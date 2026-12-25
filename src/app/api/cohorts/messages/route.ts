import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";

const sendSchema = z.object({
  cohortId: z.string().uuid("Valid cohortId is required"),
  content: z.string().trim().min(1, "Message cannot be empty").max(1500),
});

const deleteSchema = z.object({
  messageId: z.string().uuid("Valid messageId is required"),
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
    const parsed = sendSchema.safeParse(body);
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

    const role = (userRow?.role ?? user.app_metadata?.role ?? "student") as
      | "student"
      | "mentor"
      | "core_admin";

    let senderName = "OmegaX Member";
    let allowed = role === "core_admin";

    if (role === "core_admin") {
      senderName = "Core Admin";
    } else if (role === "mentor") {
      const { data: mentor } = await admin
        .from("mentors")
        .select("id, full_name")
        .eq("user_id", user.id)
        .maybeSingle();
      if (mentor) {
        senderName = mentor.full_name;
        const { data: cohort } = await admin
          .from("cohorts")
          .select("id, mentor_id")
          .eq("id", parsed.data.cohortId)
          .maybeSingle();
        if (cohort?.mentor_id === mentor.id) {
          allowed = true;
        } else {
          const { data: memberAssignments } = await admin
            .from("cohort_members")
            .select("student_id")
            .eq("cohort_id", parsed.data.cohortId);
          const sIds = (memberAssignments ?? []).map((m) => m.student_id);
          if (sIds.length > 0) {
            const { data: link } = await admin
              .from("mentor_assignments")
              .select("id")
              .eq("mentor_id", mentor.id)
              .in("student_id", sIds)
              .limit(1)
              .maybeSingle();
            allowed = Boolean(link);
          }
        }
      }
    } else {
      const { data: student } = await admin
        .from("student_profiles")
        .select("id, full_name")
        .eq("user_id", user.id)
        .maybeSingle();
      if (student) {
        senderName = student.full_name;
        const { data: membership } = await admin
          .from("cohort_members")
          .select("id")
          .eq("cohort_id", parsed.data.cohortId)
          .eq("student_id", student.id)
          .maybeSingle();
        allowed = Boolean(membership);
      }
    }

    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data: inserted, error } = await admin
      .from("cohort_messages")
      .insert({
        cohort_id: parsed.data.cohortId,
        sender_id: user.id,
        sender_name: senderName,
        sender_role: role,
        content: parsed.data.content,
      })
      .select("id, sender_id, sender_name, sender_role, content, sent_at")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message ?? "Could not send message" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: inserted }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = deleteSchema.safeParse(body);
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
    if (role !== "core_admin" && role !== "mentor") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Mentors may only moderate messages inside cohorts they own.
    if (role === "mentor") {
      const [{ data: mentor }, { data: msg }] = await Promise.all([
        admin.from("mentors").select("id").eq("user_id", user.id).maybeSingle(),
        admin
          .from("cohort_messages")
          .select("cohort_id, cohorts(mentor_id)")
          .eq("id", parsed.data.messageId)
          .maybeSingle(),
      ]);

      const cohortObj = msg?.cohorts
        ? Array.isArray(msg.cohorts)
          ? msg.cohorts[0]
          : msg.cohorts
        : null;

      if (!mentor || !msg || cohortObj?.mentor_id !== mentor.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const { error } = await admin
      .from("cohort_messages")
      .delete()
      .eq("id", parsed.data.messageId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
