"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/backend/supabase/client";

export function SignOutButton({ variant = "light" }: { variant?: "light" | "dark" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const classes =
    variant === "dark"
      ? "inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
      : "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 cursor-pointer w-full";

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className={classes}
    >
      <LogOut className="h-3.5 w-3.5" />
      {loading ? "Signing out..." : "Sign out"}
    </button>
  );
}
