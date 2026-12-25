"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { CAREER_TRACKS, type CareerTrack } from "@/backend/lib/tracks";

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
  careerTrack?: CareerTrack;
  boardFocus?: boolean;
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
  const [careerTrack, setCareerTrack] = useState<CareerTrack>(
    prefill?.careerTrack ?? "explorer"
  );
  const [boardFocus, setBoardFocus] = useState(
    Boolean(prefill?.boardFocus || prefill?.careerTrack === "board_excellence")
  );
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
          careerTrack: role === "student" ? careerTrack : undefined,
          boardFocus:
            role === "student"
              ? careerTrack === "board_excellence"
                ? true
                : boardFocus
              : undefined,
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
      className="rounded-xl bg-white p-6 sm:p-7 border border-slate-200 shadow-xs space-y-5"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
          <UserPlus className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Create User Account
          </h2>
          <p className="text-xs text-slate-500">
            Accounts use Mobile Number + Password (no SMS/OTP cost).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as RoleOption)}
            className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          >
            <option value="student">Student</option>
            <option value="mentor">Mentor</option>
            <option value="core_admin">Core Admin</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Rahul Kumar"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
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
            className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Password (Admin-set)
          </label>
          <input
            type="text"
            required
            minLength={6}
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>

        {role === "student" && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Class
              </label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              >
                {[8, 9, 10, 11, 12].map((cls) => (
                  <option key={cls} value={cls}>
                    Class {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                City
              </label>
              <input
                type="text"
                placeholder="e.g. Patna"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Career / Exam Goal
              </label>
              <select
                value={careerTrack}
                onChange={(e) => {
                  const next = e.target.value as CareerTrack;
                  setCareerTrack(next);
                  if (next === "board_excellence") setBoardFocus(true);
                }}
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              >
                {CAREER_TRACKS.map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Board
              </label>
              <select
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              >
                <option value="CBSE">CBSE</option>
                <option value="BSEB">BSEB</option>
                <option value="ICSE">ICSE</option>
                <option value="Other State Board">Other State Board</option>
              </select>
            </div>

            {careerTrack !== "board_excellence" &&
              (classLevel === "10" || classLevel === "12") && (
                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={boardFocus}
                      onChange={(e) => setBoardFocus(e.target.checked)}
                      className="accent-indigo-600"
                    />
                    Also focusing on 90%+ in Class {classLevel} Board Exams
                  </label>
                </div>
              )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                School Name
              </label>
              <input
                type="text"
                placeholder="e.g. DAV Public School"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          </>
        )}

        {role === "mentor" && (
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Expertise (comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g. Software Engineering, Career Guidance"
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700">
          {success}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full sm:w-auto rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
      >
        {loading ? "Creating Account..." : "Create Account"}
      </button>
    </form>
  );
}
