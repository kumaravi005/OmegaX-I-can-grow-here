const { z } = require("zod");
const { query } = require("../db/pool");
const { ok, created, fail } = require("../utils/http");
const { sendNotification } = require("../services/notification.service");

const profileSchema = z.object({
  body: z.object({
    expertise_areas: z.array(z.string()).min(1),
    company: z.string().optional(),
    designation: z.string().optional(),
    years_experience: z.number().int().min(0).optional(),
    bio: z.string().optional(),
    availability_hours: z.number().int().min(0).optional(),
    hourly_rate: z.number().int().min(0).optional()
  })
});

const studentIdSchema = z.object({ params: z.object({ studentId: z.string().uuid() }) });

const assignTaskSchema = z.object({
  params: z.object({ studentId: z.string().uuid() }),
  body: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    difficulty: z.enum(["beginner", "intermediate", "advanced"]),
    category: z.string().optional(),
    due_date: z.string().datetime().optional()
  })
});

const feedbackSchema = z.object({
  params: z.object({ taskId: z.string().uuid() }),
  body: z.object({
    feedback: z.string().min(1),
    score: z.number().int().min(0).max(100)
  })
});

async function upsertProfile(req, res) {
  const body = req.body;
  const result = await query(
    `INSERT INTO mentor_profiles (user_id, expertise_areas, company, designation, years_experience, bio, availability_hours, hourly_rate)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (user_id) DO UPDATE SET
       expertise_areas = EXCLUDED.expertise_areas,
       company = EXCLUDED.company,
       designation = EXCLUDED.designation,
       years_experience = EXCLUDED.years_experience,
       bio = EXCLUDED.bio,
       availability_hours = EXCLUDED.availability_hours,
       hourly_rate = EXCLUDED.hourly_rate
     RETURNING *`,
    [
      req.user.user_id,
      body.expertise_areas,
      body.company,
      body.designation,
      body.years_experience,
      body.bio,
      body.availability_hours,
      body.hourly_rate
    ]
  );

  return ok(res, result.rows[0], "Mentor profile saved");
}

async function listStudents(req, res) {
  const result = await query(
    `SELECT
      u.id, u.first_name, u.last_name, sp.class, sp.current_level, sp.career_clarity_score,
      COUNT(t.id)::int AS tasks_total,
      COUNT(t.id) FILTER (WHERE t.status = 'completed')::int AS tasks_completed,
      MAX(s.scheduled_at) FILTER (WHERE s.status = 'completed') AS last_session
     FROM student_profiles sp
     JOIN users u ON u.id = sp.user_id
     LEFT JOIN tasks t ON t.assigned_to = u.id
     LEFT JOIN sessions s ON s.student_id = u.id AND s.mentor_id = $1
     WHERE sp.mentor_id = $1
     GROUP BY u.id, sp.id
     ORDER BY u.first_name NULLS LAST, u.email`,
    [req.user.user_id]
  );

  return ok(res, {
    data: result.rows.map((row) => ({
      id: row.id,
      name: [row.first_name, row.last_name].filter(Boolean).join(" "),
      class: row.class,
      current_level: row.current_level,
      progress: {
        career_clarity: row.career_clarity_score,
        completion_rate: row.tasks_total ? row.tasks_completed / row.tasks_total : 0
      },
      last_session: row.last_session
    }))
  });
}

async function studentOverview(req, res) {
  const assigned = await query("SELECT 1 FROM student_profiles WHERE user_id = $1 AND mentor_id = $2", [
    req.params.studentId,
    req.user.user_id
  ]);

  if (!assigned.rowCount) return fail(res, 404, "STUDENT_NOT_FOUND", "Assigned student not found");

  const [student, tasks, sessions, feedback] = await Promise.all([
    query("SELECT id, email, first_name, last_name, phone FROM users WHERE id = $1", [req.params.studentId]),
    query("SELECT * FROM tasks WHERE assigned_to = $1 ORDER BY created_at DESC", [req.params.studentId]),
    query("SELECT * FROM sessions WHERE student_id = $1 AND mentor_id = $2 ORDER BY scheduled_at DESC", [req.params.studentId, req.user.user_id]),
    query("SELECT COUNT(*)::int AS feedback_given, COALESCE(AVG(score), 0)::float AS average_score FROM tasks WHERE assigned_to = $1 AND mentor_id = $2 AND mentor_feedback IS NOT NULL", [req.params.studentId, req.user.user_id])
  ]);

  return ok(res, {
    student: student.rows[0],
    tasks: tasks.rows,
    sessions: sessions.rows,
    feedback_given: feedback.rows[0].feedback_given,
    average_rating: Number(feedback.rows[0].average_score || 0).toFixed(1)
  });
}

async function assignTask(req, res) {
  const assigned = await query("SELECT 1 FROM student_profiles WHERE user_id = $1 AND mentor_id = $2", [
    req.params.studentId,
    req.user.user_id
  ]);

  if (!assigned.rowCount) return fail(res, 404, "STUDENT_NOT_FOUND", "Assigned student not found");

  const result = await query(
    `INSERT INTO tasks (title, description, difficulty, category, assigned_to, mentor_id, due_date)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      req.body.title,
      req.body.description,
      req.body.difficulty,
      req.body.category,
      req.params.studentId,
      req.user.user_id,
      req.body.due_date
    ]
  );

  await sendNotification(req.params.studentId, "task_assigned", {
    title: "New task assigned",
    message: req.body.title,
    action_url: `/student/tasks/${result.rows[0].id}`
  });

  return created(res, result.rows[0], "Task assigned");
}

async function giveTaskFeedback(req, res) {
  const result = await query(
    `UPDATE tasks
     SET status = 'completed', mentor_feedback = $3, score = $4, feedback_date = NOW()
     WHERE id = $1 AND mentor_id = $2
     RETURNING id, assigned_to`,
    [req.params.taskId, req.user.user_id, req.body.feedback, req.body.score]
  );

  if (!result.rowCount) return fail(res, 404, "TASK_NOT_FOUND", "Task not found");

  await sendNotification(result.rows[0].assigned_to, "feedback_received", {
    title: "Feedback received",
    message: "Your mentor reviewed your task.",
    action_url: `/student/tasks/${result.rows[0].id}`
  });

  return ok(res, null, "Feedback provided. Student notified.");
}

module.exports = {
  profileSchema,
  studentIdSchema,
  assignTaskSchema,
  feedbackSchema,
  upsertProfile,
  listStudents,
  studentOverview,
  assignTask,
  giveTaskFeedback
};
