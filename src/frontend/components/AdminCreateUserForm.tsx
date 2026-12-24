"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";

type RoleOption = "student" | "mentor" | "core_admin";

interface CreatedUserSummary {
  id: string;
  phone: string;
  role: RoleOption;
  fullName: string;
}

export interface CreateUserPrefill {
  leadId?: string;
  fullName?: string;
  mobile?: string;
  classLevel?: string;
  board?: string;
  fatherName?: string;
  address?: string;
}

export function AdminCreateUserForm({
  prefill,
  onCreated,
}: {
  prefill?: CreateUserPrefill | null;
  onCreated?: (user: CreatedUserSummary) => void;
}) {
  const [role, setRole] = useState<RoleOption>("student");
  const [fullName, setFullName] = useState(prefill?.fullName ?? "");
  const [mobile, setMobile] = useState(prefill?.mobile ?? "");
  const [password, setPassword] = useState("");
  const [classLevel, setClassLevel] = useState(prefill?.classLevel ?? "10");
  const [board, setBoard] = useState(prefill?.board ?? "CBSE");
  const [fatherName, setFatherName] = useState(prefill?.fatherName ?? "");
  const [address, setAddress] = useState(prefill?.address ?? "");
  const [schoolName, setSchoolName] = useState("");
  const [city, setCity] = useState("");
  const [expertise, setExpertise] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          mobile,
          password,
          classLevel: role === "student" ? Number(classLevel) : undefined,
          board: role === "student" ? board : undefined,
          fatherName: role === "student" ? fatherName : undefined,
          address: role === "student" ? address : undefined,
          schoolName: role === "student" ? schoolName : undefined,
          city: role === "student" ? city : undefined,
          expertise: role === "mentor" ? expertise : undefined,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Failed to create account.");
        return;
      }

      const created: CreatedUserSummary = payload.user;
      setSuccess(
        `Created ${created.role} account for ${created.fullName} (+91 ${created.phone}). Share the password securely with them.`
      );
      setFullName("");
      setMobile("");
      setPassword("");
      setBoard("CBSE");
      setFatherName("");
      setAddress("");
      setSchoolName("");
      setCity("");
      setExpertise("");
      onCreated?.(created);
    } catch {
      setError("Network error while creating user.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F45B26]/15 text-[#F45B26] border border-[#F45B26]/30">
          <UserPlus className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-white">
            Create User Account
          </h2>
          <p className="text-xs text-zinc-400">
            Accounts use Mobile Number + Password (no SMS/OTP cost).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as RoleOption)}
            className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-[#F45B26]"
          >
            <option value="student">Student</option>
            <option value="mentor">Mentor</option>
            <option value="core_admin">Core Admin</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Rahul Kumar"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
            Mobile Number (10 digits)
          </label>
          <input
            type="tel"
            inputMode="numeric"
            required
            placeholder="9876543210"
            maxLength={13}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
            Password (Admin-set)
          </label>
          <input
            type="text"
            required
            minLength={6}
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
          />
        </div>

        {role === "student" && (
          <>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Class
              </label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
                className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-[#F45B26]"
              >
                {[8, 9, 10, 11, 12].map((cls) => (
                  <option key={cls} value={cls}>
                    Class {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                City
              </label>
              <input
                type="text"
                placeholder="e.g. Patna"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                School Name
              </label>
              <input
                type="text"
                placeholder="e.g. DAV Public School"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
              />
            </div>
          </>
        )}

        {role === "mentor" && (
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Expertise (comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g. Software Engineering, Career Guidance"
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              className="w-full rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
            />
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#D12052]/40 bg-[#D12052]/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {success}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-6 py-3 text-sm font-extrabold text-white transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
      >
        {loading ? "Creating Account..." : "Create Account"}
      </button>
    </form>
  );
}
