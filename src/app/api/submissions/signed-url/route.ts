import { NextResponse } from "next/server";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";

/**
 * Generates a short-lived signed URL (10 minutes) for a submission attachment
 * stored in the private `submissions` bucket, after verifying authorization.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const studentTaskId = url.searchParams.get("studentTaskId");

    if (!studentTaskId) {
      return NextResponse.json(
        { error: "studentTaskId query parameter is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data: submission } = await admin
      .from("submissions")
      .select("student_id, attachment_url")
      .eq("student_task_id", studentTaskId)
      .maybeSingle();

    if (!submission?.attachment_url) {
      return NextResponse.json({ error: "Attachment not found" }, { status: 404 });
    }

    const { data: userRow } = await admin
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = userRow?.role ?? user.app_metadata?.role;
    let allowed = role === "core_admin";

    if (!allowed && role === "student") {
      const { data: studentProfile } = await admin
        .from("student_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();
      allowed = studentProfile?.id === submission.student_id;
    } else if (!allowed && role === "mentor") {
      const { data: mentor } = await admin
        .from("mentors")
        .select("id")
        .eq("user_id", user.id)
        .single();
      if (mentor) {
        const { data: assignment } = await admin
          .from("mentor_assignments")
          .select("id")
          .eq("student_id", submission.student_id)
          .eq("mentor_id", mentor.id)
          .maybeSingle();
        allowed = Boolean(assignment);
      }
    }

    if (!allowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data: signed, error } = await admin.storage
      .from("submissions")
      .createSignedUrl(submission.attachment_url, 600);

    if (error || !signed?.signedUrl) {
      return NextResponse.json(
        { error: error?.message ?? "Could not create signed URL" },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: signed.signedUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
