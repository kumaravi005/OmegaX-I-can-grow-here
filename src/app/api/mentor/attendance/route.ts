import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";

const attendanceSchema = z.object({
  sessionId: z.string().uuid("Valid sessionId is required"),
  studentId: z.string().uuid("Valid studentId is required"),
  attended: z.boolean(),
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
    const parsed = attendanceSchema.safeParse(body);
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
    if (!isAdmin) {
      const { data: mentor } = await admin
        .from("mentors")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (!mentor) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const { data: session } = await admin
        .from("sessions")
        .select("id, mentor_id")
        .eq("id", parsed.data.sessionId)
        .single();

      if (!session || session.mentor_id !== mentor.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const { error } = await admin.from("session_attendees").upsert(
      {
        session_id: parsed.data.sessionId,
        student_id: parsed.data.studentId,
        attended: parsed.data.attended,
      },
      { onConflict: "session_id,student_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ updated: true, attended: parsed.data.attended });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
