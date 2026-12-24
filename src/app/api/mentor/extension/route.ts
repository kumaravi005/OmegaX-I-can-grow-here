import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import { createNotification } from "@/backend/lib/notifications";

const decisionSchema = z.object({
  studentTaskId: z.string().uuid("Valid studentTaskId is required"),
  decision: z.enum(["approved", "rejected"]),
  extendDays: z.coerce.number().int().min(1).max(14).default(2),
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
    const parsed = decisionSchema.safeParse(body);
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

    const { data: st } = await admin
      .from("student_tasks")
      .select("id, student_id, deadline, tasks(title), student_profiles(user_id)")
      .eq("id", parsed.data.studentTaskId)
      .single();

    if (!st) {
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
        .eq("student_id", st.student_id)
        .eq("mentor_id", mentor.id)
        .maybeSingle();

      if (!assignment) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const nextDeadline =
      parsed.data.decision === "approved"
        ? new Date(
            Math.max(Date.now(), new Date(st.deadline).getTime()) +
              parsed.data.extendDays * 24 * 60 * 60 * 1000
          ).toISOString()
        : st.deadline;

    const { error } = await admin
      .from("student_tasks")
      .update({
        extension_status: parsed.data.decision,
        deadline: nextDeadline,
        status: parsed.data.decision === "approved" ? "assigned" : undefined,
      })
      .eq("id", st.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const studentProfileObj = Array.isArray(st.student_profiles)
      ? st.student_profiles[0]
      : st.student_profiles;
    const taskObj = Array.isArray(st.tasks) ? st.tasks[0] : st.tasks;

    if (studentProfileObj?.user_id) {
      await createNotification(admin, {
        userId: studentProfileObj.user_id,
        type: "extension_decision",
        title:
          parsed.data.decision === "approved"
            ? `Extension Approved (+${parsed.data.extendDays}d)`
            : "Extension Not Approved",
        message:
          parsed.data.decision === "approved"
            ? `Your deadline for "${taskObj?.title ?? "your task"}" has been extended by ${parsed.data.extendDays} days.`
            : `Please complete "${taskObj?.title ?? "your task"}" within the current deadline.`,
      });
    }

    return NextResponse.json({
      extensionStatus: parsed.data.decision,
      deadline: nextDeadline,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
