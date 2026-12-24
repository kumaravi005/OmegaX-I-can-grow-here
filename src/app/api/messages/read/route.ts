import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/backend/supabase/server";

const readSchema = z.object({
  senderUserId: z.string().uuid("Valid senderUserId is required"),
});

/**
 * Marks unread messages sent by `senderUserId` to the current user as read.
 */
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
    const parsed = readSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const { error } = await supabase
      .from("messages")
      .update({ read_at: nowIso })
      .eq("receiver_id", user.id)
      .eq("sender_id", parsed.data.senderUserId)
      .is("read_at", null);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ readAt: nowIso });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
