import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  classLevel: z.coerce.number().int().min(8).max(12).optional(),
  city: z.string().trim().max(100).optional(),
  isActive: z.boolean().optional(),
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const { id: userId } = await context.params;
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: targetUser } = await admin
      .from("users")
      .select("id, role")
      .eq("id", userId)
      .maybeSingle();

    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (typeof parsed.data.isActive === "boolean") {
      await admin
        .from("users")
        .update({ is_active: parsed.data.isActive })
        .eq("id", userId);

      // Soft-ban/unban in Supabase Auth so deactivated users cannot sign in.
      await admin.auth.admin.updateUserById(userId, {
        ban_duration: parsed.data.isActive ? "none" : "876000h",
      });
    }

    if (targetUser.role === "student") {
      const updates: Record<string, unknown> = {};
      if (parsed.data.fullName !== undefined) updates.full_name = parsed.data.fullName;
      if (parsed.data.classLevel !== undefined) updates.class_level = parsed.data.classLevel;
      if (parsed.data.city !== undefined) updates.city = parsed.data.city;
      if (Object.keys(updates).length > 0) {
        await admin.from("student_profiles").update(updates).eq("user_id", userId);
      }
    } else if (targetUser.role === "mentor" && parsed.data.fullName !== undefined) {
      await admin
        .from("mentors")
        .update({ full_name: parsed.data.fullName })
        .eq("user_id", userId);
    }

    return NextResponse.json({ updated: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
