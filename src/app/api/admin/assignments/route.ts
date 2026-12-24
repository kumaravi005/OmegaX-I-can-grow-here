import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import { createNotification } from "@/backend/lib/notifications";

const assignSchema = z.object({
  studentId: z.string().uuid("Valid studentId is required"),
  mentorId: z.string().uuid("Valid mentorId is required"),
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

    const { data: userRow } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if ((userRow?.role ?? user.app_metadata?.role) !== "core_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = assignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Demote any previous primary mentor so only one mentor is marked primary.
    await admin
      .from("mentor_assignments")
      .update({ is_primary: false })
      .eq("student_id", parsed.data.studentId)
      .neq("mentor_id", parsed.data.mentorId);

    const { error } = await admin.from("mentor_assignments").upsert(
      {
        student_id: parsed.data.studentId,
        mentor_id: parsed.data.mentorId,
        is_primary: true,
      },
      { onConflict: "student_id,mentor_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const [{ data: studentRow }, { data: mentorRow }] = await Promise.all([
      admin
        .from("student_profiles")
        .select("user_id, full_name")
        .eq("id", parsed.data.studentId)
        .maybeSingle(),
      admin
        .from("mentors")
        .select("user_id, full_name")
        .eq("id", parsed.data.mentorId)
        .maybeSingle(),
    ]);

    if (studentRow?.user_id && mentorRow?.full_name) {
      await createNotification(admin, {
        userId: studentRow.user_id,
        type: "mentor_assigned",
        title: `Mentor Assigned: ${mentorRow.full_name}`,
        message: "You can now chat, attend sessions, and submit tasks with your mentor.",
      });
    }
    if (mentorRow?.user_id && studentRow?.full_name) {
      await createNotification(admin, {
        userId: mentorRow.user_id,
        type: "student_assigned",
        title: `New Student: ${studentRow.full_name}`,
        message: "A new student has been assigned to your mentorship cohort.",
      });
    }

    return NextResponse.json({ assigned: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
