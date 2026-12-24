import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import { buildJitsiRoomUrl } from "@/backend/lib/calendar";
import { createNotification } from "@/backend/lib/notifications";

const createSessionSchema = z.object({
  title: z.string().trim().min(2, "Session title is required").max(160),
  description: z.string().trim().max(500).optional(),
  sessionType: z.enum(["1on1", "group", "global"]).default("1on1"),
  scheduledAt: z.string().min(1, "Scheduled date/time is required"),
  useBuiltInCall: z.boolean().default(true),
  meetingLink: z.string().trim().optional().nullable(),
  studentIds: z.array(z.string().uuid()).optional(),
});

/**
 * Creates a session, auto-links `session_attendees` rows so invited students
 * can see non-global sessions under RLS, and notifies invited students.
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: mentor } = await admin
      .from("mentors")
      .select("id, full_name")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!mentor) {
      return NextResponse.json({ error: "Mentor profile not found" }, { status: 403 });
    }

    const placeholderLink =
      !parsed.data.useBuiltInCall && parsed.data.meetingLink
        ? parsed.data.meetingLink
        : `https://meet.jit.si/OmegaX-Mentorship-${Date.now()}`;

    const { data: sessionRow, error: sessionError } = await admin
      .from("sessions")
      .insert({
        mentor_id: mentor.id,
        title: parsed.data.title,
        description: parsed.data.description || "Scheduled mentorship session.",
        session_type: parsed.data.sessionType,
        meeting_link: placeholderLink,
        scheduled_at: new Date(parsed.data.scheduledAt).toISOString(),
      })
      .select("id, scheduled_at, meeting_link")
      .single();

    if (sessionError || !sessionRow) {
      return NextResponse.json(
        { error: sessionError?.message ?? "Could not create session" },
        { status: 500 }
      );
    }

    let finalLink = sessionRow.meeting_link;
    if (parsed.data.useBuiltInCall) {
      finalLink = buildJitsiRoomUrl(sessionRow.id);
      await admin
        .from("sessions")
        .update({ meeting_link: finalLink })
        .eq("id", sessionRow.id);
    }

    // Determine invited students for session_attendees so RLS exposes the session.
    let targetStudentIds = parsed.data.studentIds ?? [];
    if (targetStudentIds.length === 0) {
      const { data: assignments } = await admin
        .from("mentor_assignments")
        .select("student_id")
        .eq("mentor_id", mentor.id);
      targetStudentIds = (assignments ?? []).map((a) => a.student_id);
    }

    if (targetStudentIds.length > 0) {
      // Only keep students assigned to this mentor.
      const { data: allowedAssignments } = await admin
        .from("mentor_assignments")
        .select("student_id, student_profiles(user_id)")
        .eq("mentor_id", mentor.id)
        .in("student_id", targetStudentIds);

      const attendeeRows = (allowedAssignments ?? []).map((a) => ({
        session_id: sessionRow.id,
        student_id: a.student_id,
        attended: false,
      }));

      if (attendeeRows.length > 0) {
        await admin
          .from("session_attendees")
          .upsert(attendeeRows, { onConflict: "session_id,student_id" });
      }

      const formattedTime = new Date(sessionRow.scheduled_at).toLocaleString(
        undefined,
        {
          weekday: "short",
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }
      );

      for (const a of allowedAssignments ?? []) {
        const sp = Array.isArray(a.student_profiles)
          ? a.student_profiles[0]
          : a.student_profiles;
        if (sp?.user_id) {
          await createNotification(admin, {
            userId: sp.user_id,
            type: "session_scheduled",
            title: `Session Scheduled: ${parsed.data.title}`,
            message: `With ${mentor.full_name} on ${formattedTime}.`,
          });
        }
      }
    }

    return NextResponse.json(
      {
        session: {
          id: sessionRow.id,
          meetingLink: finalLink,
          scheduledAt: sessionRow.scheduled_at,
          invitedStudentIds: targetStudentIds,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
