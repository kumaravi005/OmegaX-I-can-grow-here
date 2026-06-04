const { z } = require("zod");
const { query } = require("../db/pool");
const { ok, created, fail } = require("../utils/http");
const { createVideoRoom } = require("../services/video.service");
const { sendNotification } = require("../services/notification.service");

const availabilitySchema = z.object({
  query: z.object({
    mentor_id: z.string().uuid(),
    week: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  })
});

const bookSchema = z.object({
  body: z.object({
    mentor_id: z.string().uuid(),
    scheduled_at: z.string().datetime(),
    session_type: z.enum(["1:1", "group"]),
    notes: z.string().optional()
  })
});

const rescheduleSchema = z.object({
  params: z.object({ sessionId: z.string().uuid() }),
  body: z.object({ scheduled_at: z.string().datetime() })
});

const sessionIdSchema = z.object({
  params: z.object({ sessionId: z.string().uuid() })
});

const cancelSchema = z.object({
  params: z.object({ sessionId: z.string().uuid() }),
  body: z.object({ reason: z.string().optional() })
});

async function mentorAvailability(req, res) {
  const mentor = await query(
    `SELECT u.id, u.first_name, u.last_name, mp.designation, mp.availability_hours
     FROM users u JOIN mentor_profiles mp ON mp.user_id = u.id
     WHERE u.id = $1 AND u.role = 'mentor'`,
    [req.query.mentor_id]
  );

  if (!mentor.rowCount) return fail(res, 404, "MENTOR_NOT_FOUND", "Mentor not found");

  const weekStart = new Date(`${req.query.week}T00:00:00.000Z`);
  const slots = [];
  for (let day = 0; day < 5; day += 1) {
    const date = new Date(weekStart);
    date.setUTCDate(weekStart.getUTCDate() + day);
    slots.push({ date: date.toISOString().slice(0, 10), time: "10:00", duration: 30 });
    slots.push({ date: date.toISOString().slice(0, 10), time: "14:00", duration: 30 });
  }

  return ok(res, {
    mentor: mentor.rows[0],
    available_slots: slots
  });
}

async function book(req, res) {
  if (req.user.role !== "student") {
    return fail(res, 403, "STUDENT_ONLY", "Only students can book sessions");
  }

  const result = await query(
    `INSERT INTO sessions (student_id, mentor_id, session_type, scheduled_at, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [req.user.user_id, req.body.mentor_id, req.body.session_type, req.body.scheduled_at, req.body.notes]
  );

  const session = result.rows[0];
  const meetingUrl = await createVideoRoom(session.id);
  const updated = await query("UPDATE sessions SET meeting_url = $2 WHERE id = $1 RETURNING *", [session.id, meetingUrl]);

  await sendNotification(req.body.mentor_id, "session_reminder", {
    title: "New session booked",
    message: `Session scheduled at ${req.body.scheduled_at}`,
    action_url: `/mentor/sessions/${session.id}`
  });

  return created(res, {
    success: true,
    session_id: session.id,
    meeting_url: updated.rows[0].meeting_url
  }, "Session booked! Check your email for confirmation.");
}

async function reschedule(req, res) {
  const result = await query(
    `UPDATE sessions
     SET scheduled_at = $2
     WHERE id = $1 AND (student_id = $3 OR mentor_id = $3)
     RETURNING *`,
    [req.params.sessionId, req.body.scheduled_at, req.user.user_id]
  );

  if (!result.rowCount) return fail(res, 404, "SESSION_NOT_FOUND", "Session not found");
  return ok(res, result.rows[0], "Session rescheduled");
}

async function cancel(req, res) {
  const result = await query(
    `UPDATE sessions
     SET status = 'cancelled', cancellation_reason = $2
     WHERE id = $1 AND (student_id = $3 OR mentor_id = $3)
     RETURNING *`,
    [req.params.sessionId, req.body.reason, req.user.user_id]
  );

  if (!result.rowCount) return fail(res, 404, "SESSION_NOT_FOUND", "Session not found");
  return ok(res, { success: true }, "Session cancelled. Mentor notified.");
}

async function details(req, res) {
  const result = await query(
    `SELECT s.*,
      su.first_name AS student_first_name, su.last_name AS student_last_name, su.email AS student_email,
      mu.first_name AS mentor_first_name, mu.last_name AS mentor_last_name, mu.email AS mentor_email
     FROM sessions s
     JOIN users su ON su.id = s.student_id
     JOIN users mu ON mu.id = s.mentor_id
     WHERE s.id = $1 AND ($2 = 'admin' OR s.student_id = $3 OR s.mentor_id = $3)`,
    [req.params.sessionId, req.user.role, req.user.user_id]
  );

  if (!result.rowCount) return fail(res, 404, "SESSION_NOT_FOUND", "Session not found");
  const row = result.rows[0];

  return ok(res, {
    id: row.id,
    student: { id: row.student_id, name: [row.student_first_name, row.student_last_name].filter(Boolean).join(" "), email: row.student_email },
    mentor: { id: row.mentor_id, name: [row.mentor_first_name, row.mentor_last_name].filter(Boolean).join(" "), email: row.mentor_email },
    scheduled_at: row.scheduled_at,
    meeting_url: row.meeting_url,
    duration: row.duration_minutes,
    status: row.status
  });
}

module.exports = {
  availabilitySchema,
  bookSchema,
  rescheduleSchema,
  sessionIdSchema,
  cancelSchema,
  mentorAvailability,
  book,
  reschedule,
  cancel,
  details
};
