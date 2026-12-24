"use client";

import { useState, Suspense, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Phone, ArrowLeft } from "lucide-react";
import { createClient } from "@/backend/supabase/client";
import {
  getDashboardPathForRole,
  isUserRole,
  isValidIndianMobile,
  mobileToAuthEmail,
} from "@/backend/lib/auth";

function ConfigMissingBanner() {
  const searchParams = useSearchParams();
  if (searchParams.get("config") !== "missing") return null;
  return (
    <div
      role="alert"
      className="mb-6 rounded-xl border border-[#F8DE22]/35 bg-[#F8DE22]/10 px-4 py-3 text-xs text-[#F8DE22] leading-relaxed"
    >
      Supabase environment keys are not configured yet on this deployment. Add{" "}
      <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
      <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
      <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> to enable live sign-in.
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!isValidIndianMobile(mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const email = mobileToAuthEmail(mobile);

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError || !data.user) {
        setError("Invalid mobile number or password.");
        return;
      }

      // Check role from public.users first, then fallback to app_metadata.
      const { data: userRow } = await supabase
        .from("users")
        .select("role")
        .eq("id", data.user.id)
        .single();

      const candidateRole = userRow?.role ?? data.user.app_metadata?.role;
      const role = isUserRole(candidateRole) ? candidateRole : "student";

      router.push(getDashboardPathForRole(role));
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to connect. Please check Supabase configuration.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-dvh bg-[#060608] text-zinc-100 flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] bg-[#F45B26]/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[420px] h-[420px] bg-[#D12052]/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to OmegaX
        </Link>

        <div className="glass-panel rounded-3xl p-7 sm:p-9 border border-white/10 shadow-2xl">
          <div className="mb-8">
            <div className="inline-flex flex-col items-center w-fit leading-none mb-4">
              <span className="text-[28px] font-black tracking-tighter text-white leading-[0.95] whitespace-nowrap">
                Omega<span className="text-[#D12052]">X</span>
              </span>
              <span className="text-[7.5px] font-semibold uppercase tracking-[0.12em] text-zinc-400 mt-[5px] whitespace-nowrap">
                Look Beyond Limits
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Sign in to your account
            </h1>
            <p className="text-sm text-zinc-400 mt-2">
              Enter your registered mobile number and the password provided by the OmegaX Core Admin.
            </p>
          </div>

          <Suspense fallback={null}>
            <ConfigMissingBanner />
          </Suspense>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="mobile"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2"
              >
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <span className="absolute left-10 top-1/2 -translate-y-1/2 text-sm text-zinc-500 font-medium select-none">
                  +91
                </span>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="username"
                  placeholder="9876543210"
                  maxLength={13}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  required
                  className="w-full rounded-xl bg-zinc-950/80 border border-white/10 pl-20 pr-4 py-3 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26] transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl bg-zinc-950/80 border border-white/10 pl-10 pr-11 py-3 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#D12052]/40 bg-[#D12052]/10 px-4 py-3 text-sm text-rose-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] py-3.5 text-sm font-extrabold text-white transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60 cursor-pointer shadow-[0_10px_28px_-6px_rgba(244,91,38,0.45)]"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-xs text-zinc-400 leading-relaxed">
            Don&apos;t have a login or forgot your password? Accounts and passwords are created and reset by the <strong className="text-zinc-200">OmegaX Core Admin</strong>.
          </div>
        </div>
      </div>
    </main>
  );
}
