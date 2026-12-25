import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import { CAREER_TRACK_IDS, type CareerTrack } from "@/backend/lib/tracks";
import { syncStudentCohort } from "@/backend/lib/cohorts";
import { createNotification } from "@/backend/lib/notifications";

const updateTrackSchema = z.object({
  studentId: z.string().uuid("Valid studentId is required"),
  careerTrack: z.enum(CAREER_TRACK_IDS),
  boardFocus: z.boolean().optional(),
});

const assignCohortMentorSchema = z.object({
  cohortId: z.string().uuid("Valid cohortId is required"),
  mentorId: z.string().uuid("Valid mentorId is required").nullable(),
});

/**
 * Allows Core Admin to assign (or clear) the owning mentor of a cohort group.
 * Under migration 0006, only the assigned cohort mentor can view and moderate it.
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

    const admin = createAdminClient();
    const { data: userRow } = await admin
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if ((userRow?.role ?? user.app_metadata?.role) !== "core_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = assignCohortMentorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { data: cohortRow, error } = await admin
      .from("cohorts")
      .update({ mentor_id: parsed.data.mentorId })
      .eq("id", parsed.data.cohortId)
      .select("id, name, mentor_id")
      .single();

    if (error || !cohortRow) {
      return NextResponse.json(
        { error: error?.message ?? "Cohort not found" },
        { status: error ? 500 : 404 }
      );
    }

    if (parsed.data.mentorId) {
      const { data: mentorRow } = await admin
        .from("mentors")
        .select("user_id")
        .eq("id", parsed.data.mentorId)
        .maybeSingle();

      if (mentorRow?.user_id) {
        await createNotification(admin, {
          userId: mentorRow.user_id,
          type: "cohort_assigned",
          title: `Cohort Assigned: ${cohortRow.name}`,
          message: "You can now view and moderate this cohort group in My Students → Cohort Groups.",
        });
      }
    }

    return NextResponse.json({
      updated: true,
      cohortId: cohortRow.id,
      mentorId: cohortRow.mentor_id,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Allows Core Admin (or the student's assigned mentor) to switch a student's
 * career track / board focus and automatically move them into the right cohort.
 */
export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateTrackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: userRow } = await admin
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = userRow?.role ?? user.app_metadata?.role;
    const isAdmin = role === "core_admin";

    if (!isAdmin) {
      if (role !== "mentor") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const { data: mentor } = await admin
        .from("mentors")
        .select("id")
        .eq("user_id", user.id)
        .single();
      if (!mentor) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const { data: assignment } = await admin
        .from("mentor_assignments")
        .select("id")
        .eq("student_id", parsed.data.studentId)
        .eq("mentor_id", mentor.id)
        .maybeSingle();
      if (!assignment) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const { data: student } = await admin
      .from("student_profiles")
      .select("id, user_id, class_level, board, board_focus")
      .eq("id", parsed.data.studentId)
      .single();

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const nextBoardFocus =
      parsed.data.boardFocus !== undefined
        ? parsed.data.boardFocus
        : parsed.data.careerTrack === "board_excellence"
        ? true
        : student.board_focus;

    const { error: updateErr } = await admin
      .from("student_profiles")
      .update({
        career_track: parsed.data.careerTrack,
        board_focus: nextBoardFocus,
      })
      .eq("id", student.id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    const cohort = await syncStudentCohort(admin, {
      studentId: student.id,
      classLevel: student.class_level,
      careerTrack: parsed.data.careerTrack as CareerTrack,
      board: student.board,
    });

    if (student.user_id && cohort) {
      await createNotification(admin, {
        userId: student.user_id,
        type: "cohort_updated",
        title: `Moved to ${cohort.name}`,
        message: "Your peer cohort group and resources have been updated.",
      });
    }

    return NextResponse.json({
      updated: true,
      careerTrack: parsed.data.careerTrack,
      boardFocus: nextBoardFocus,
      cohort,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
