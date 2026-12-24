import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/backend/supabase/env";
import { createAdminClient } from "@/backend/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Lightweight health check & Supabase free-tier keep-alive endpoint.
 * Pinged every 3 days by .github/workflows/keep-alive.yml so the free
 * PostgreSQL database does not auto-pause after 7 days of inactivity.
 */
export async function GET() {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ status: "ok", database: "not_configured" });
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.from("users").select("id").limit(1);

    if (error) {
      return NextResponse.json(
        { status: "degraded", database: "error" },
        { status: 503 }
      );
    }

    return NextResponse.json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { status: "degraded", database: "unreachable" },
      { status: 503 }
    );
  }
}
