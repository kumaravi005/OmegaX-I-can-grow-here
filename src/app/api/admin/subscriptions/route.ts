import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";

const createSubSchema = z.object({
  studentId: z.string().uuid("Valid studentId is required"),
  planName: z.string().trim().min(2, "Plan name is required"),
  amountInr: z.coerce.number().int().min(0),
  durationDays: z.coerce.number().int().min(1).max(365),
  status: z.enum(["trial", "active", "expired", "cancelled"]).default("active"),
  upiRef: z.string().trim().max(120).optional().nullable(),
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

const updateSubSchema = z.object({
  id: z.string().uuid("Valid subscription id is required"),
  status: z.enum(["trial", "active", "expired", "cancelled"]),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const parsed = updateSubSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const updates: Record<string, string> = { status: parsed.data.status };
    if (parsed.data.endDate) updates.end_date = parsed.data.endDate;

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("subscriptions")
      .update(updates)
      .eq("id", parsed.data.id)
      .select("id, status, end_date")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ subscription: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const parsed = createSubSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + parsed.data.durationDays * 24 * 60 * 60 * 1000
    );

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("subscriptions")
      .insert({
        student_id: parsed.data.studentId,
        plan_name: parsed.data.planName,
        amount_inr: parsed.data.amountInr,
        start_date: startDate.toISOString().slice(0, 10),
        end_date: endDate.toISOString().slice(0, 10),
        status: parsed.data.status,
        upi_ref: parsed.data.upiRef || null,
      })
      .select("id, student_id, plan_name, amount_inr, start_date, end_date, status, upi_ref")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ subscription: data }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
