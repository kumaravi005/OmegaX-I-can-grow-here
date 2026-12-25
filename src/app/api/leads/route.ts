import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidIndianMobile, normalizeMobile } from "@/backend/lib/auth";
import { CAREER_TRACK_IDS } from "@/backend/lib/tracks";
import { isSupabaseConfigured } from "@/backend/supabase/env";
import { createAdminClient } from "@/backend/supabase/admin";
import { createClient } from "@/backend/supabase/server";

const leadSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter the student's full name"),
  classLevel: z.coerce.number().int().min(8).max(12),
  board: z.enum(["CBSE", "BSEB", "ICSE", "Other State Board"]),
  careerTrack: z.enum(CAREER_TRACK_IDS).default("explorer"),
  boardFocus: z.boolean().default(false),
  mobile: z
    .string()
    .min(10, "Enter a valid 10-digit mobile number")
    .refine(isValidIndianMobile, "Enter a valid 10-digit Indian mobile number"),
  fatherName: z.string().trim().min(2, "Please enter father's name"),
  address: z.string().trim().min(5, "Please enter your full address"),
  selectedPlan: z.string().trim().max(120).optional().nullable(),
});

const updateLeadSchema = z.object({
  id: z.string().uuid("Valid lead ID is required"),
  status: z.enum(["new", "contacted", "converted", "archived"]),
  notes: z.string().trim().max(500).optional(),
});

// Lightweight best-effort in-memory cooldown per mobile number (60s).
const recentSubmissions = new Map<string, number>();
const COOLDOWN_MS = 60_000;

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

  const role = userRow?.role ?? user.app_metadata?.role;
  if (role !== "core_admin") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { user };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid form input" },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizeMobile(parsed.data.mobile);
    const now = Date.now();
    const lastSeen = recentSubmissions.get(normalizedPhone);
    if (lastSeen && now - lastSeen < COOLDOWN_MS) {
      return NextResponse.json(
        { saved: true, deduplicated: true },
        { status: 200 }
      );
    }

    // If Supabase isn't configured yet (local dev), succeed gracefully so WhatsApp flow still works.
    if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { saved: false, preview: true },
        { status: 200 }
      );
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("clarity_requests")
      .insert({
        full_name: parsed.data.fullName,
        class_level: parsed.data.classLevel,
        board: parsed.data.board,
        career_track: parsed.data.careerTrack,
        board_focus:
          parsed.data.careerTrack === "board_excellence"
            ? true
            : parsed.data.boardFocus,
        mobile: normalizedPhone,
        father_name: parsed.data.fatherName,
        address: parsed.data.address,
        selected_plan: parsed.data.selectedPlan ?? null,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Could not save request. Please try WhatsApp directly." },
        { status: 500 }
      );
    }

    recentSubmissions.set(normalizedPhone, now);
    return NextResponse.json({ saved: true, id: data.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 }
    );
  }
}

export async function GET() {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("clarity_requests")
      .select("id, full_name, class_level, board, career_track, board_focus, mobile, father_name, address, selected_plan, status, notes, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ leads: data ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const parsed = updateLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { error } = await admin
      .from("clarity_requests")
      .update({
        status: parsed.data.status,
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      })
      .eq("id", parsed.data.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ updated: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
