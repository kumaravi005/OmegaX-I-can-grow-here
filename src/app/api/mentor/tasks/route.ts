import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import { createNotification } from "@/backend/lib/notifications";

const assignTaskSchema = z.object({
  studentId: z.string().uuid("Valid studentId is required"),
  title: z.string().trim().min(2, "Task title is required").max(160),
  description: z.string().trim().max(2000).optional(),
  category: z.string().trim().max(60).default("General"),
  deadlineDays: z.coerce.number().int().min(1).max(60).default(3),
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
    const parsed = assignTaskSchema.safeParse(body);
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

    const { data: assignment } = await admin
      .from("mentor_assignments")
      .select("student_id, student_profiles(user_id)")
      .eq("mentor_id", mentor.id)
      .eq("student_id", parsed.data.studentId)
      .maybeSingle();

    if (!assignment) {
      return NextResponse.json({ error: "Student is not assigned to you" }, { status: 403 });
    }

    const description =
      parsed.data.description || "Complete the assigned task and submit a short reflection.";
    const deadlineIso = new Date(
      Date.now() + parsed.data.deadlineDays * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data: taskRow, error: taskError } = await admin
      .from("tasks")
      .insert({
        title: parsed.data.title,
        description,
        category: parsed.data.category,
        task_type: "custom",
        created_by_mentor: mentor.id,
      })
      .select("id")
      .single();

    if (taskError || !taskRow) {
      return NextResponse.json(
        { error: taskError?.message ?? "Could not create task" },
        { status: 500 }
      );
    }

    const { data: stRow, error: assignError } = await admin
      .from("student_tasks")
      .insert({
        task_id: taskRow.id,
        student_id: parsed.data.studentId,
        assigned_by: mentor.id,
        status: "assigned",
        deadline: deadlineIso,
      })
      .select("id")
      .single();

    if (assignError || !stRow) {
      return NextResponse.json(
        { error: assignError?.message ?? "Could not assign task" },
        { status: 500 }
      );
    }

    const sp = Array.isArray(assignment.student_profiles)
      ? assignment.student_profiles[0]
      : assignment.student_profiles;
    if (sp?.user_id) {
      await createNotification(admin, {
        userId: sp.user_id,
        type: "task_assigned",
        title: `New Task: ${parsed.data.title}`,
        message: `${mentor.full_name} assigned a task due in ${parsed.data.deadlineDays} days.`,
      });
    }

    return NextResponse.json(
      { studentTaskId: stRow.id, deadlineIso, description },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
