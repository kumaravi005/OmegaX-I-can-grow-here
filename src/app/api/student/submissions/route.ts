import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import {
  awardStudentAchievements,
  createNotification,
  updateStudentActivityAndStreak,
} from "@/backend/lib/notifications";

const submissionSchema = z.object({
  studentTaskId: z.string().uuid("Valid studentTaskId is required"),
  content: z.string().trim().min(1, "Reflection content is required").max(5000),
  attachmentUrl: z.string().trim().max(500).optional().nullable(),
});

/**
 * Allows an authenticated student to submit progress for their own task
 * and atomically updates student_tasks.status to 'submitted' without
 * loosening mentor-only UPDATE RLS on student_tasks.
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
    const parsed = submissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: studentProfile } = await admin
      .from("student_profiles")
      .select("id, full_name")
      .eq("user_id", user.id)
      .single();

    if (!studentProfile) {
      return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
    }

    const { data: studentTask } = await admin
      .from("student_tasks")
      .select("id, student_id, assigned_by, tasks(title)")
      .eq("id", parsed.data.studentTaskId)
      .single();

    if (!studentTask || studentTask.student_id !== studentProfile.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { error: insertError } = await admin.from("submissions").insert({
      student_task_id: studentTask.id,
      student_id: studentProfile.id,
      content: parsed.data.content,
      attachment_url: parsed.data.attachmentUrl ?? null,
    });

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 400 });
    }

    await admin
      .from("student_tasks")
      .update({ status: "submitted" })
      .eq("id", studentTask.id);

    await updateStudentActivityAndStreak(admin, studentProfile.id);
    await awardStudentAchievements(admin, studentProfile.id);

    if (studentTask.assigned_by) {
      const { data: mentor } = await admin
        .from("mentors")
        .select("user_id")
        .eq("id", studentTask.assigned_by)
        .maybeSingle();

      if (mentor?.user_id) {
        const taskObj = Array.isArray(studentTask.tasks)
          ? studentTask.tasks[0]
          : studentTask.tasks;
        await createNotification(admin, {
          userId: mentor.user_id,
          type: "submission_received",
          title: `Submission: ${studentProfile.full_name}`,
          message: `Submitted "${taskObj?.title ?? "a task"}" — review within 8 hours.`,
        });
      }
    }

    return NextResponse.json({ submitted: true }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
