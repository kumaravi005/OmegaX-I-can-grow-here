const { z } = require("zod");
const { query } = require("../db/pool");
const { ok, created, fail } = require("../utils/http");
const { sendNotification } = require("../services/notification.service");

const updateProfileSchema = z.object({
  body: z.object({
    class: z.number().int().min(8).max(12).optional(),
    school_name: z.string().optional(),
    interests: z.array(z.string()).optional(),
    career_clarity_score: z.number().int().min(0).max(100).optional(),
    current_level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
    parent_email: z.string().email().optional(),
    parent_phone: z.string().optional()
  })
});

const listTasksSchema = z.object({
  query: z.object({
    status: z.enum(["assigned", "submitted", "under_review", "completed", "failed"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10)
  })
});

const submitTaskSchema = z.object({
  params: z.object({ taskId: z.string().uuid() }),
  body: z.object({
    submission_url: z.string().url(),
    notes: z.string().optional()
  })
});

async function startDiscoveryWeek(req, res) {
  const firstGroupSession = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const result = await query(
    `UPDATE student_profiles
     SET subscription_plan = 'free', subscription_start_date = NOW(), subscription_end_date = NOW() + INTERVAL '7 days'
     WHERE user_id = $1
     RETURNING id, user_id`,
    [req.user.user_id]
  );

  if (!result.rowCount) return fail(res, 404, "STUDENT_PROFILE_NOT_FOUND", "Student profile not found");

  return created(res, {
    student_id: req.user.user_id,
    discovery_week_id: result.rows[0].id,
    first_group_session: firstGroupSession
  }, "Welcome to discovery week! Join your first group session tomorrow.");
}

async function getProfile(req, res) {
  const result = await query(
    `SELECT
      u.id, u.email, u.first_name, u.last_name, u.phone, u.profile_picture_url, u.bio, u.location,
      sp.*,
      mu.id AS mentor_user_id, mu.first_name AS mentor_first_name, mu.last_name AS mentor_last_name,
      mp.designation AS mentor_designation, mp.expertise_areas AS mentor_expertise_areas
     FROM users u
     JOIN student_profiles sp ON sp.user_id = u.id
     LEFT JOIN users mu ON mu.id = sp.mentor_id
     LEFT JOIN mentor_profiles mp ON mp.user_id = mu.id
     WHERE u.id = $1`,
    [req.user.user_id]
  );

  if (!result.rowCount) return fail(res, 404, "STUDENT_PROFILE_NOT_FOUND", "Student profile not found");
  const row = result.rows[0];

  return ok(res, {
    user: {
      id: row.user_id,
      email: row.email,
      first_name: row.first_name,
      last_name: row.last_name,
      phone: row.phone,
      profile_picture_url: row.profile_picture_url,
      bio: row.bio,
      location: row.location
    },
    profile: {
      class: row.class,
      school_name: row.school_name,
      interests: row.interests,
      career_clarity_score: row.career_clarity_score,
      current_level: row.current_level,
      mentor: row.mentor_user_id ? {
        id: row.mentor_user_id,
        name: [row.mentor_first_name, row.mentor_last_name].filter(Boolean).join(" "),
        designation: row.mentor_designation,
        expertise_areas: row.mentor_expertise_areas
      } : null,
      subscription_plan: row.subscription_plan
    }
  });
}

async function updateProfile(req, res) {
  const fields = ["class", "school_name", "interests", "career_clarity_score", "current_level", "parent_email", "parent_phone"];
  const updates = fields.filter((field) => req.body[field] !== undefined);

  if (!updates.length) return fail(res, 400, "NO_UPDATES", "At least one profile field is required");

  const setClause = updates.map((field, index) => `${field} = $${index + 2}`).join(", ");
  const values = updates.map((field) => req.body[field]);
  const result = await query(
    `UPDATE student_profiles SET ${setClause} WHERE user_id = $1 RETURNING *`,
    [req.user.user_id, ...values]
  );

  return ok(res, result.rows[0], "Student profile updated");
}

async function listTasks(req, res) {
  const { status, page, limit } = req.query;
  const offset = (page - 1) * limit;
  const values = [req.user.user_id];
  const where = ["assigned_to = $1"];

  if (status) {
    values.push(status);
    where.push(`status = $${values.length}`);
  }

  const countResult = await query(`SELECT COUNT(*)::int AS total FROM tasks WHERE ${where.join(" AND ")}`, values);
  values.push(limit, offset);
  const tasks = await query(
    `SELECT id, title, description, difficulty, category, due_date, status, score, mentor_feedback, created_at
     FROM tasks
     WHERE ${where.join(" AND ")}
     ORDER BY created_at DESC
     LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values
  );

  const total = countResult.rows[0].total;
  return ok(res, {
    data: tasks.rows,
    pagination: {
      current_page: page,
      total_pages: Math.ceil(total / limit),
      total_items: total
    }
  });
}

async function submitTask(req, res) {
  const result = await query(
    `UPDATE tasks
     SET status = 'submitted', submission_url = $3, submission_notes = $4, submission_date = NOW()
     WHERE id = $1 AND assigned_to = $2
     RETURNING id, mentor_id`,
    [req.params.taskId, req.user.user_id, req.body.submission_url, req.body.notes]
  );

  if (!result.rowCount) return fail(res, 404, "TASK_NOT_FOUND", "Task not found");

  const task = result.rows[0];
  if (task.mentor_id) {
    await sendNotification(task.mentor_id, "feedback_received", {
      title: "Task submitted",
      message: "A student submitted a task for review.",
      action_url: `/mentor/tasks/${task.id}`
    });
  }

  return ok(res, { task_id: task.id, status: "submitted" }, "Task submitted! Your mentor will review within 48 hours.");
}

async function getProgress(req, res) {
  const result = await query(
    `SELECT
      sp.career_clarity_score,
      COUNT(t.id)::int AS tasks_total,
      COUNT(t.id) FILTER (WHERE t.status = 'completed')::int AS tasks_completed,
      COALESCE(AVG(f.rating), 0)::float AS mentor_feedback_avg,
      COUNT(s.id) FILTER (WHERE s.status = 'completed')::int AS sessions_attended
     FROM student_profiles sp
     LEFT JOIN tasks t ON t.assigned_to = sp.user_id
     LEFT JOIN sessions s ON s.student_id = sp.user_id
     LEFT JOIN feedback f ON f.to_user_id = sp.user_id
     WHERE sp.user_id = $1
     GROUP BY sp.user_id, sp.career_clarity_score`,
    [req.user.user_id]
  );

  const row = result.rows[0] || {};
  return ok(res, {
    career_clarity_score: row.career_clarity_score || 0,
    tasks_completed: row.tasks_completed || 0,
    tasks_total: row.tasks_total || 0,
    sessions_attended: row.sessions_attended || 0,
    skills_learned: ["Communication", "Problem Solving", "Time Management"],
    mentor_feedback_avg: Number(row.mentor_feedback_avg || 0).toFixed(1),
    growth_trajectory: (row.tasks_completed || 0) > 0 ? "improving" : "starting"
  });
}

module.exports = {
  updateProfileSchema,
  listTasksSchema,
  submitTaskSchema,
  startDiscoveryWeek,
  getProfile,
  updateProfile,
  listTasks,
  submitTask,
  getProgress
};
