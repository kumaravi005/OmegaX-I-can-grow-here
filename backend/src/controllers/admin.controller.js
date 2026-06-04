const { z } = require("zod");
const { query } = require("../db/pool");
const { ok, fail } = require("../utils/http");
const { sendNotification } = require("../services/notification.service");

const listStudentsSchema = z.object({
  query: z.object({
    status: z.enum(["active", "inactive"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
    sort: z.enum(["created_at", "email", "first_name"]).default("created_at")
  })
});

const mentorIdSchema = z.object({
  params: z.object({ mentorId: z.string().uuid() })
});

const paymentsSchema = z.object({
  query: z.object({
    date_from: z.string().optional(),
    date_to: z.string().optional()
  })
});

async function dashboard(req, res) {
  const result = await query(
    `SELECT
      COUNT(*) FILTER (WHERE role = 'student')::int AS total_students,
      COUNT(*) FILTER (WHERE role = 'student' AND is_active)::int AS active_students,
      COUNT(*) FILTER (WHERE role = 'mentor')::int AS total_mentors,
      COALESCE((SELECT SUM(amount) FROM payments WHERE status = 'completed'), 0)::int AS total_revenue,
      COALESCE((SELECT SUM(amount) FROM payments WHERE status = 'completed' AND created_at >= date_trunc('month', NOW())), 0)::int AS revenue_this_month,
      COALESCE((SELECT AVG(rating) FROM feedback), 0)::float AS avg_student_rating,
      (SELECT COUNT(*) FROM mentor_profiles WHERE is_verified = false)::int AS pending_mentor_approvals
     FROM users`
  );

  return ok(res, result.rows[0]);
}

async function listStudents(req, res) {
  const { status, page, limit, sort } = req.query;
  const offset = (page - 1) * limit;
  const values = [];
  const where = ["role = 'student'"];

  if (status) {
    values.push(status === "active");
    where.push(`is_active = $${values.length}`);
  }

  const count = await query(`SELECT COUNT(*)::int AS total FROM users WHERE ${where.join(" AND ")}`, values);
  values.push(limit, offset);
  const students = await query(
    `SELECT u.id, u.email, u.first_name, u.last_name, u.phone, u.is_active, u.created_at,
      sp.class, sp.school_name, sp.subscription_plan
     FROM users u
     LEFT JOIN student_profiles sp ON sp.user_id = u.id
     WHERE ${where.map((clause) => clause.startsWith("role") ? `u.${clause}` : `u.${clause}`).join(" AND ")}
     ORDER BY u.${sort} DESC
     LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values
  );

  const total = count.rows[0].total;
  return ok(res, {
    data: students.rows,
    pagination: {
      current_page: page,
      total_pages: Math.ceil(total / limit),
      total_items: total
    }
  });
}

async function listMentors(req, res) {
  const result = await query(
    `SELECT u.id, u.first_name, u.last_name, u.email, mp.expertise_areas AS expertise,
      mp.is_verified, mp.created_at AS pending_since, mp.rating
     FROM users u
     JOIN mentor_profiles mp ON mp.user_id = u.id
     WHERE u.role = 'mentor'
     ORDER BY mp.is_verified ASC, mp.created_at DESC`
  );

  return ok(res, {
    data: result.rows.map((mentor) => ({
      ...mentor,
      name: [mentor.first_name, mentor.last_name].filter(Boolean).join(" "),
      actions: mentor.is_verified ? [] : ["approve", "reject", "request_docs"]
    }))
  });
}

async function verifyMentor(req, res) {
  const result = await query(
    `UPDATE mentor_profiles SET is_verified = true WHERE user_id = $1 RETURNING user_id`,
    [req.params.mentorId]
  );

  if (!result.rowCount) return fail(res, 404, "MENTOR_NOT_FOUND", "Mentor not found");

  await sendNotification(req.params.mentorId, "feedback_received", {
    title: "Mentor profile verified",
    message: "Your OmegaX mentor profile has been approved.",
    action_url: "/mentor"
  });

  return ok(res, null, "Mentor verified. Notification sent.");
}

async function paymentAnalytics(req, res) {
  const values = [];
  const where = ["status = 'completed'"];

  if (req.query.date_from) {
    values.push(req.query.date_from);
    where.push(`created_at >= $${values.length}`);
  }

  if (req.query.date_to) {
    values.push(req.query.date_to);
    where.push(`created_at <= $${values.length}`);
  }

  const summary = await query(
    `SELECT COALESCE(SUM(amount), 0)::int AS total_revenue,
      COUNT(*)::int AS transactions,
      COALESCE(COUNT(*) FILTER (WHERE status = 'completed')::float / NULLIF(COUNT(*), 0), 0) AS success_rate
     FROM payments
     WHERE ${where.join(" AND ")}`,
    values
  );

  const topPlans = await query(
    `SELECT plan_type AS plan, COUNT(*)::int AS count, SUM(amount)::int AS revenue
     FROM payments
     WHERE ${where.join(" AND ")}
     GROUP BY plan_type
     ORDER BY revenue DESC`,
    values
  );

  return ok(res, {
    ...summary.rows[0],
    top_plans: topPlans.rows
  });
}

module.exports = {
  listStudentsSchema,
  mentorIdSchema,
  paymentsSchema,
  dashboard,
  listStudents,
  listMentors,
  verifyMentor,
  paymentAnalytics
};
