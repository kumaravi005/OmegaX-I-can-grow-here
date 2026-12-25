import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import { createNotification } from "@/backend/lib/notifications";

const assignSchema = z.object({
  studentId: z.string().uuid("Valid studentId is required"),
  mentorId: z.string().uuid("Valid mentorId is required"),
  subject: z.string().trim().min(2, "Subject is required").max(60).default("General Mentorship"),
  isPrimary: z.boolean().optional(),
});

const removeSchema = z.object({
  studentId: z.string().uuid("Valid studentId is required"),
  mentorId: z.string().uuid("Valid mentorId is required"),
});

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const { data: userRow } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if ((userRow?.role ?? user.app_metadata?.role) !== "core_admin") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { user };
}

/**
 * Assigns a mentor/teacher to a student for a specific subject without removing
 * other subject teachers assigned to the same student.
 */
export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const parsed = assignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Only demote previous primary if caller explicitly marks this one primary.
    let makePrimary = parsed.data.isPrimary;
    if (makePrimary === undefined) {
      const { data: existing } = await admin
        .from("mentor_assignments")
        .select("id")
        .eq("student_id", parsed.data.studentId)
        .eq("is_primary", true)
        .limit(1);
      makePrimary = (existing ?? []).length === 0;
    }

    if (makePrimary) {
      await admin
        .from("mentor_assignments")
        .update({ is_primary: false })
        .eq("student_id", parsed.data.studentId)
        .neq("mentor_id", parsed.data.mentorId);
    }

    const { error } = await admin.from("mentor_assignments").upsert(
      {
        student_id: parsed.data.studentId,
        mentor_id: parsed.data.mentorId,
        subject: parsed.data.subject,
        is_primary: makePrimary,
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
        title: `${parsed.data.subject}: ${mentorRow.full_name}`,
        message: `Assigned to guide you in ${parsed.data.subject}. You can now message them privately in Chat.`,
      });
    }
    if (mentorRow?.user_id && studentRow?.full_name) {
      await createNotification(admin, {
        userId: mentorRow.user_id,
        type: "student_assigned",
        title: `New Student (${parsed.data.subject}): ${studentRow.full_name}`,
        message: `Assigned to you for ${parsed.data.subject}.`,
      });
    }

    return NextResponse.json({
      assigned: true,
      subject: parsed.data.subject,
      isPrimary: makePrimary,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const parsed = removeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { error } = await admin
      .from("mentor_assignments")
      .delete()
      .eq("student_id", parsed.data.studentId)
      .eq("mentor_id", parsed.data.mentorId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ removed: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
