import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import {
  awardStudentAchievements,
  computeGrowthLevel,
  createNotification,
} from "@/backend/lib/notifications";

const reviewSchema = z.object({
  studentTaskId: z.string().uuid("Valid studentTaskId is required"),
  feedback: z.string().trim().min(1, "Feedback is required").max(3000),
});

/**
 * Allows an assigned mentor (or core_admin) to review a submission, mark the
 * student_task as 'reviewed', and award +25 consistency points with automatic
 * growth level progression.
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
    const parsed = reviewSchema.safeParse(body);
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

    const isAdmin = userRow?.role === "core_admin";

    const { data: studentTask } = await admin
      .from("student_tasks")
      .select("id, student_id, status")
      .eq("id", parsed.data.studentTaskId)
      .single();

    if (!studentTask) {
      return NextResponse.json({ error: "Task assignment not found" }, { status: 404 });
    }

    if (!isAdmin) {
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
        .eq("student_id", studentTask.student_id)
        .eq("mentor_id", mentor.id)
        .maybeSingle();

      if (!assignment) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const nowIso = new Date().toISOString();
    const { error: subError } = await admin
      .from("submissions")
      .update({
        mentor_feedback: parsed.data.feedback,
        reviewed_at: nowIso,
      })
      .eq("student_task_id", studentTask.id);

    if (subError) {
      return NextResponse.json({ error: subError.message }, { status: 500 });
    }

    await admin
      .from("student_tasks")
      .update({ status: "reviewed" })
      .eq("id", studentTask.id);

    // Award +25 consistency points only the first time a task transitions to reviewed.
    const { data: profile } = await admin
      .from("student_profiles")
      .select("user_id, consistency_score, growth_level")
      .eq("id", studentTask.student_id)
      .single();

    if (studentTask.status !== "reviewed") {
      const nextScore = (profile?.consistency_score ?? 0) + 25;
      const nextLevel = computeGrowthLevel(nextScore);

      await admin
        .from("student_profiles")
        .update({
          consistency_score: nextScore,
          growth_level: nextLevel,
        })
        .eq("id", studentTask.student_id);

      if (profile?.user_id) {
        await createNotification(admin, {
          userId: profile.user_id,
          type: "task_reviewed",
          title: "Task Reviewed (+25 pts)",
          message:
            nextLevel !== profile.growth_level
              ? `You leveled up to ${nextLevel}! Check your mentor feedback.`
              : "Your mentor left feedback on your submission.",
        });
      }
    }

    await awardStudentAchievements(admin, studentTask.student_id);

    return NextResponse.json({ reviewed: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
