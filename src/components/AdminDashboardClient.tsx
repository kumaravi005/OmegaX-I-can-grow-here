"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  KeyRound,
  Link2,
  MessageSquare,
  Search,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/components/DashboardShell";
import { AdminCreateUserForm } from "@/components/AdminCreateUserForm";
import { Toast } from "@/components/Toast";
import {
  MOCK_MENTORS,
  MOCK_MESSAGES,
  MOCK_STUDENTS,
  type StudentSummary,
} from "@/lib/mock-data";

interface AdminDashboardClientProps {
  studentCount?: number;
  mentorCount?: number;
  previewMode?: boolean;
}

export function AdminDashboardClient({
  previewMode = false,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [students, setStudents] = useState<StudentSummary[]>(MOCK_STUDENTS);
  const [mentors] = useState(MOCK_MENTORS);
  const [userTableTab, setUserTableTab] = useState<"students" | "mentors">("students");
  const [search, setSearch] = useState("");
  const [selectedMentorByStudent, setSelectedMentorByStudent] = useState<Record<string, string>>({});

  // Reset password modal state
  const [resetTarget, setResetTarget] = useState<{ id: string; name: string; mobile: string } | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!resetTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setResetTarget(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [resetTarget]);

  const unassignedStudents = students.filter((s) => !s.assignedMentorId);

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview", icon: ShieldAlert, badge: unassignedStudents.length },
    { id: "create", label: "Create User", icon: UserPlus },
    { id: "users", label: "Users", icon: Users },
    { id: "assign", label: "Assign", icon: Link2, badge: unassignedStudents.length },
    { id: "audit", label: "Chat Audit", icon: MessageSquare },
  ];

  function handleAssignMentor(studentId: string) {
    const mentorId = selectedMentorByStudent[studentId] || mentors[0]?.id;
    if (!mentorId) return;
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, assignedMentorId: mentorId } : s))
    );
    const mentorName = mentors.find((m) => m.id === mentorId)?.fullName ?? "mentor";
    setToast(`Student assigned to ${mentorName}.`);
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!resetTarget || newPassword.length < 6) return;

    if (previewMode) {
      setResetMessage(`Preview Mode: password reset simulated for +91 ${resetTarget.mobile}.`);
      setNewPassword("");
      return;
    }

    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: resetTarget.id, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setResetMessage(data.error ?? "Failed to reset password.");
      return;
    }
    setResetMessage(`Password updated for +91 ${resetTarget.mobile}.`);
    setNewPassword("");
  }

  const filteredStudents = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.mobile.includes(search) ||
      s.city.toLowerCase().includes(search.toLowerCase())
  );

  const filteredMentors = mentors.filter(
    (m) =>
      m.fullName.toLowerCase().includes(search.toLowerCase()) ||
      m.mobile.includes(search)
  );

  return (
    <DashboardShell
      roleLabel="Core Admin"
      roleAccent="#D12052"
      title="OmegaX Control Center"
      subtitle="Manage accounts (mobile + password), SLA alerts, mentor assignments, and chat audits."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      previewMode={previewMode}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Students
              </p>
              <p className="text-3xl font-black text-[#03AED2] mt-2">
                {students.length}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Mentors
              </p>
              <p className="text-3xl font-black text-[#F8DE22] mt-2">
                {mentors.length}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Unassigned
              </p>
              <p className="text-3xl font-black text-[#F45B26] mt-2">
                {unassignedStudents.length}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                SLA Alerts
              </p>
              <p className="text-3xl font-black text-[#D12052] mt-2">2</p>
            </div>
          </div>

          <section className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#D12052]" />
              Active Alerts
            </h2>
            <div className="space-y-3">
              <div className="rounded-xl border border-[#D12052]/35 bg-[#D12052]/10 px-4 py-3 text-sm text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  <strong>SLA approaching:</strong> Ankit Yadav&apos;s submission has 1.8h left before the 8-hour review SLA.
                </span>
                <span className="text-xs font-bold uppercase text-[#F8DE22]">Mentor: Aarav Sharma</span>
              </div>
              <div className="rounded-xl border border-[#F8DE22]/30 bg-[#F8DE22]/10 px-4 py-3 text-sm text-[#F8DE22] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  <strong>Inactive student:</strong> Priya Singh has not opened OmegaX for 4 days.
                </span>
                <span className="text-xs font-bold uppercase">Class 9 • Muzaffarpur</span>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === "create" && (
        <div className="max-w-3xl">
          <AdminCreateUserForm
            onCreated={(user) => {
              if (user.role === "student") {
                setStudents((prev) => [
                  {
                    id: user.id,
                    fullName: user.fullName,
                    mobile: user.phone,
                    classLevel: 10,
                    schoolName: "Pending",
                    city: "India",
                    growthLevel: "Explorer",
                    consistencyScore: 0,
                    streakDays: 0,
                    lastActive: "Just created",
                    assignedMentorId: null,
                  },
                  ...prev,
                ]);
              }
            }}
          />
        </div>
      )}

      {activeTab === "users" && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUserTableTab("students")}
                className={`rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer ${
                  userTableTab === "students"
                    ? "bg-[#D12052] text-white border-[#D12052]"
                    : "bg-white/5 text-zinc-400 border-white/10"
                }`}
              >
                Students ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setUserTableTab("mentors")}
                className={`rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer ${
                  userTableTab === "mentors"
                    ? "bg-[#D12052] text-white border-[#D12052]"
                    : "bg-white/5 text-zinc-400 border-white/10"
                }`}
              >
                Mentors ({mentors.length})
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or mobile..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl bg-zinc-950/90 border border-white/10 pl-10 pr-4 py-2.5 sm:py-2 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D12052]"
              />
            </div>
          </div>

          {/* Mobile stacked user cards */}
          <div className="md:hidden space-y-3">
            {userTableTab === "students"
              ? filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{student.fullName}</p>
                      <p className="text-xs font-mono text-zinc-400">+91 {student.mobile}</p>
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Class {student.classLevel} • {student.city} •{" "}
                        <span className="text-[#F8DE22] font-semibold">
                          {student.growthLevel}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTarget({
                          id: student.id,
                          name: student.fullName,
                          mobile: student.mobile,
                        });
                        setResetMessage(null);
                        setNewPassword("");
                      }}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-200 active:scale-95 cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-[#F45B26]" />
                      Reset
                    </button>
                  </div>
                ))
              : filteredMentors.map((mentor) => (
                  <div
                    key={mentor.id}
                    className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{mentor.fullName}</p>
                      <p className="text-xs font-mono text-zinc-400">+91 {mentor.mobile}</p>
                      <p className="text-[11px] text-zinc-500 mt-1 truncate">
                        {mentor.expertise.join(", ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTarget({
                          id: mentor.id,
                          name: mentor.fullName,
                          mobile: mentor.mobile,
                        });
                        setResetMessage(null);
                        setNewPassword("");
                      }}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-zinc-200 active:scale-95 cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-[#F45B26]" />
                      Reset
                    </button>
                  </div>
                ))}
          </div>

          {/* Desktop data table */}
          <div className="hidden md:block glass-panel rounded-3xl p-6 border border-white/10 overflow-x-auto">
            {userTableTab === "students" ? (
              <table className="w-full text-left text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-zinc-500">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Mobile</th>
                    <th className="py-3 pr-4">Class / City</th>
                    <th className="py-3 pr-4">Level</th>
                    <th className="py-3">Password</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="border-b border-white/5 text-zinc-300">
                      <td className="py-3.5 pr-4 font-bold text-white">{student.fullName}</td>
                      <td className="py-3.5 pr-4 font-mono text-xs">+91 {student.mobile}</td>
                      <td className="py-3.5 pr-4 text-xs">
                        Class {student.classLevel} • {student.city}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="rounded-full bg-[#F8DE22]/15 text-[#F8DE22] px-2.5 py-0.5 text-[11px] font-bold">
                          {student.growthLevel}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget({
                              id: student.id,
                              name: student.fullName,
                              mobile: student.mobile,
                            });
                            setResetMessage(null);
                            setNewPassword("");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer"
                        >
                          <KeyRound className="h-3.5 w-3.5 text-[#F45B26]" />
                          Reset
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-zinc-500">
                    <th className="py-3 pr-4">Mentor</th>
                    <th className="py-3 pr-4">Mobile</th>
                    <th className="py-3 pr-4">Expertise</th>
                    <th className="py-3">Password</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMentors.map((mentor) => (
                    <tr key={mentor.id} className="border-b border-white/5 text-zinc-300">
                      <td className="py-3.5 pr-4 font-bold text-white">{mentor.fullName}</td>
                      <td className="py-3.5 pr-4 font-mono text-xs">+91 {mentor.mobile}</td>
                      <td className="py-3.5 pr-4 text-xs">{mentor.expertise.join(", ")}</td>
                      <td className="py-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget({
                              id: mentor.id,
                              name: mentor.fullName,
                              mobile: mentor.mobile,
                            });
                            setResetMessage(null);
                            setNewPassword("");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer"
                        >
                          <KeyRound className="h-3.5 w-3.5 text-[#F45B26]" />
                          Reset
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === "assign" && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-white">
            Unassigned Discovery Week Students
          </h2>
          {unassignedStudents.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
              All students are currently assigned to a mentor!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {unassignedStudents.map((student) => (
                <div
                  key={student.id}
                  className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4"
                >
                  <div>
                    <h3 className="text-lg font-extrabold text-white">
                      {student.fullName}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Class {student.classLevel} • {student.schoolName} • {student.city}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select
                      value={selectedMentorByStudent[student.id] ?? mentors[0]?.id ?? ""}
                      onChange={(e) =>
                        setSelectedMentorByStudent((prev) => ({
                          ...prev,
                          [student.id]: e.target.value,
                        }))
                      }
                      className="flex-1 rounded-xl bg-zinc-950 border border-white/10 px-3.5 py-2.5 text-sm text-white"
                    >
                      {mentors.map((mentor) => (
                        <option key={mentor.id} value={mentor.id}>
                          {mentor.fullName} ({mentor.expertise[0]})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAssignMentor(student.id)}
                      className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
                    >
                      Assign
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "audit" && (
        <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
          <h2 className="text-lg font-extrabold text-white">
            Chat Audit Log (Read-Only)
          </h2>
          <div className="space-y-3">
            {MOCK_MESSAGES.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 mb-1">
                  <span>
                    <strong className="text-zinc-200">{msg.senderName}</strong>{" "}
                    <span className="capitalize">({msg.senderRole})</span> →{" "}
                    <strong className="text-zinc-300">{msg.partnerName}</strong>
                  </span>
                  <span>{msg.timeLabel}</span>
                </div>
                <p className="text-zinc-200">{msg.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reset Password Modal (bottom-sheet on mobile) */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
          <div className="glass-panel bg-[#0d0d14] rounded-t-3xl sm:rounded-3xl border border-white/15 max-w-md w-full p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase text-[#D12052]">
                  Reset Password
                </p>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  {resetTarget.name} (+91 {resetTarget.mobile})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <input
                type="text"
                required
                minLength={6}
                placeholder="Enter new password (min 6 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl bg-zinc-950 border border-white/10 px-4 py-3 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D12052]"
              />
              {resetMessage && (
                <p className="text-xs text-emerald-300">{resetMessage}</p>
              )}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 text-sm text-zinc-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
                >
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </DashboardShell>
  );
}
