import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import {
  createNotification,
  updateStudentActivityAndStreak,
} from "@/backend/lib/notifications";

const extensionSchema = z.object({
  studentTaskId: z.string().uuid("Valid studentTaskId is required"),
  reason: z.string().trim().max(400).optional(),
});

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
    const parsed = extensionSchema.safeParse(body);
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

    const { data: st } = await admin
      .from("student_tasks")
      .select("id, student_id, assigned_by, tasks(title)")
      .eq("id", parsed.data.studentTaskId)
      .single();

    if (!st || st.student_id !== studentProfile.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { error } = await admin
      .from("student_tasks")
      .update({
        extension_status: "pending",
        extension_reason: parsed.data.reason || "Requested extra time to finish well.",
        extension_requested_at: new Date().toISOString(),
      })
      .eq("id", st.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await updateStudentActivityAndStreak(admin, studentProfile.id);

    if (st.assigned_by) {
      const { data: mentor } = await admin
        .from("mentors")
        .select("user_id")
        .eq("id", st.assigned_by)
        .maybeSingle();

      if (mentor?.user_id) {
        const taskObj = Array.isArray(st.tasks) ? st.tasks[0] : st.tasks;
        await createNotification(admin, {
          userId: mentor.user_id,
          type: "extension_request",
          title: `Extension Request: ${studentProfile.full_name}`,
          message: `Asked for extra time on "${taskObj?.title ?? "a task"}".`,
        });
      }
    }

    return NextResponse.json({ extensionStatus: "pending" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
