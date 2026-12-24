"use client";

import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { createClient } from "@/backend/supabase/client";

interface ChangePasswordCardProps {
  previewMode?: boolean;
  onSuccess?: (message: string) => void;
}

export function ChangePasswordCard({
  previewMode = false,
  onSuccess,
}: ChangePasswordCardProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (previewMode) {
      const msg = "Preview Mode: password change simulated.";
      setSuccess(msg);
      setNewPassword("");
      setConfirmPassword("");
      onSuccess?.(msg);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      const msg = "Password updated successfully.";
      setSuccess(msg);
      setNewPassword("");
      setConfirmPassword("");
      onSuccess?.(msg);
    } catch {
      setError("Unable to update password right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 max-w-lg space-y-4"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F45B26]/15 text-[#F45B26] border border-[#F45B26]/30">
          <KeyRound className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-white">Change Password</h2>
          <p className="text-xs text-zinc-400">
            Update the initial password provided by Core Admin.
          </p>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
          New Password
        </label>
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="Minimum 6 characters"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
          Confirm New Password
        </label>
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-[#D12052]/40 bg-[#D12052]/10 px-4 py-2.5 text-xs text-rose-200"
        >
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-6 py-3 text-sm font-extrabold text-white transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
      >
        {loading ? "Updating..." : "Update Password"}
      </button>
    </form>
  );
}
