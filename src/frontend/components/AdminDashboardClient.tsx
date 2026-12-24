"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CreditCard,
  Inbox,
  KeyRound,
  Link2,
  MessageSquare,
  Search,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/frontend/components/DashboardShell";
import {
  AdminCreateUserForm,
  type CreateUserPrefill,
} from "@/frontend/components/AdminCreateUserForm";
import { Toast } from "@/frontend/components/Toast";
import { getDaysUntil } from "@/backend/lib/time";
import {
  MOCK_MENTORS,
  MOCK_MESSAGES,
  MOCK_STUDENTS,
  type MentorSummary,
  type StudentSummary,
} from "@/frontend/lib/mock-data";

export interface AdminLeadItem {
  id: string;
  fullName: string;
  classLevel: number;
  board: string;
  mobile: string;
  fatherName: string;
  address: string;
  selectedPlan?: string | null;
  status: "new" | "contacted" | "converted" | "archived";
  createdAt: string;
}

export interface AdminAuditMessage {
  id: string;
  senderName: string;
  senderRole: string;
  partnerName: string;
  content: string;
  timeLabel: string;
}

export interface AdminSubscriptionItem {
  id: string;
  studentId: string;
  studentName: string;
  planName: string;
  amountInr: number;
  startDate: string;
  endDate: string;
  status: "trial" | "active" | "expired" | "cancelled";
  upiRef?: string | null;
}

interface AdminDashboardClientProps {
  currentUserId?: string;
  initialStudents?: StudentSummary[];
  initialMentors?: MentorSummary[];
  initialLeads?: AdminLeadItem[];
  initialAuditMessages?: AdminAuditMessage[];
  initialSubscriptions?: AdminSubscriptionItem[];
  slaAlertsCount?: number;
  previewMode?: boolean;
}

const PREVIEW_SUBSCRIPTIONS: AdminSubscriptionItem[] = [
  {
    id: "sub-1",
    studentId: "s-1",
    studentName: "Riya Kumari",
    planName: "3-Month Growth Pass",
    amountInr: 1499,
    startDate: "2026-12-01",
    endDate: "2027-03-01",
    status: "active",
    upiRef: "UPI4239018472",
  },
];

const PLAN_PRESETS = [
  { label: "1-Month Starter (₹599)", name: "1-Month Starter", amount: 599, days: 30 },
  { label: "3-Month Growth Pass (₹1499)", name: "3-Month Growth Pass", amount: 1499, days: 90 },
  { label: "6-Month Transformation (₹2499)", name: "6-Month Transformation", amount: 2499, days: 180 },
];

const PREVIEW_LEADS: AdminLeadItem[] = [
  {
    id: "lead-1",
    fullName: "Aman Kumar",
    classLevel: 10,
    board: "BSEB",
    mobile: "9876543211",
    fatherName: "Rajesh Kumar",
    address: "Kankarbagh, Patna",
    selectedPlan: "3-Month Growth Pass (₹1499 / 3 months)",
    status: "new",
    createdAt: "Today",
  },
];

export function AdminDashboardClient({
  currentUserId,
  initialStudents,
  initialMentors,
  initialLeads,
  initialAuditMessages,
  initialSubscriptions,
  slaAlertsCount,
  previewMode = false,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [students, setStudents] = useState<StudentSummary[]>(
    previewMode ? MOCK_STUDENTS : (initialStudents ?? [])
  );
  const [mentors, setMentors] = useState<MentorSummary[]>(
    previewMode ? MOCK_MENTORS : (initialMentors ?? [])
  );
  const [auditSearch, setAuditSearch] = useState("");
  const [visibleAuditCount, setVisibleAuditCount] = useState(20);
  const [showAllAssign, setShowAllAssign] = useState(false);
  const [leads, setLeads] = useState<AdminLeadItem[]>(
    previewMode ? PREVIEW_LEADS : (initialLeads ?? [])
  );
  const [subscriptions, setSubscriptions] = useState<AdminSubscriptionItem[]>(
    previewMode ? PREVIEW_SUBSCRIPTIONS : (initialSubscriptions ?? [])
  );
  const [createPrefill, setCreatePrefill] = useState<CreateUserPrefill | null>(null);
  const [subStudentId, setSubStudentId] = useState<string>(
    (previewMode ? MOCK_STUDENTS : (initialStudents ?? []))[0]?.id ?? ""
  );
  const [subPresetIdx, setSubPresetIdx] = useState(1);
  const [subUpiRef, setSubUpiRef] = useState("");
  const [subSaving, setSubSaving] = useState(false);
  const auditMessages: AdminAuditMessage[] = previewMode
    ? MOCK_MESSAGES.map((m) => ({
        id: m.id,
        senderName: m.senderName,
        senderRole: m.senderRole,
        partnerName: m.partnerName,
        content: m.content,
        timeLabel: m.timeLabel,
      }))
    : (initialAuditMessages ?? []);

  const [userTableTab, setUserTableTab] = useState<"students" | "mentors">("students");
  const [search, setSearch] = useState("");
  const [selectedMentorByStudent, setSelectedMentorByStudent] = useState<Record<string, string>>({});

  // Reset password modal state
  const [resetTarget, setResetTarget] = useState<{
    userId: string;
    name: string;
    mobile: string;
  } | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetSubmitting, setResetSubmitting] = useState(false);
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
  const newLeadsCount = leads.filter((l) => l.status === "new").length;
  const displaySlaAlerts = previewMode ? 1 : (slaAlertsCount ?? 0);

  const navItems: NavItem[] = [
    { id: "overview", label: "Overview", icon: ShieldAlert, badge: displaySlaAlerts },
    { id: "leads", label: "Leads", icon: Inbox, badge: newLeadsCount },
    { id: "plans", label: "Plans", icon: CreditCard },
    { id: "create", label: "Create", icon: UserPlus },
    { id: "users", label: "Users", icon: Users },
    { id: "assign", label: "Assign", icon: Link2, badge: unassignedStudents.length },
    { id: "audit", label: "Audit", icon: MessageSquare },
  ];

  async function handleRecordSubscription(e: FormEvent) {
    e.preventDefault();
    const preset = PLAN_PRESETS[subPresetIdx];
    const student = students.find((s) => s.id === subStudentId);
    if (!preset || !student) return;

    setSubSaving(true);
    try {
      const startDate = new Date().toISOString().slice(0, 10);
      const endDate = new Date(Date.now() + preset.days * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      let newId = `sub-${Date.now()}`;
      if (!previewMode) {
        const res = await fetch("/api/admin/subscriptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: student.id,
            planName: preset.name,
            amountInr: preset.amount,
            durationDays: preset.days,
            status: "active",
            upiRef: subUpiRef.trim() || null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setToast(data.error ?? "Failed to record subscription.");
          return;
        }
        newId = data.subscription.id;
      }

      setSubscriptions((prev) => [
        {
          id: newId,
          studentId: student.id,
          studentName: student.fullName,
          planName: preset.name,
          amountInr: preset.amount,
          startDate,
          endDate,
          status: "active",
          upiRef: subUpiRef.trim() || null,
        },
        ...prev,
      ]);
      setSubUpiRef("");
      setToast(`Recorded ${preset.name} for ${student.fullName}.`);
    } finally {
      setSubSaving(false);
    }
  }

  async function handleSubscriptionStatusChange(
    subId: string,
    status: AdminSubscriptionItem["status"]
  ) {
    if (!previewMode) {
      const res = await fetch("/api/admin/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: subId, status }),
      });
      if (!res.ok) {
        setToast("Could not update subscription status.");
        return;
      }
    }
    setSubscriptions((prev) =>
      prev.map((sub) => (sub.id === subId ? { ...sub, status } : sub))
    );
    setToast(`Subscription marked as ${status}.`);
  }

  async function handleToggleUserActive(
    userId: string,
    role: "student" | "mentor",
    currentActive: boolean
  ) {
    const nextActive = !currentActive;
    if (!previewMode) {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      if (!res.ok) {
        setToast("Could not update user status.");
        return;
      }
    }
    if (role === "student") {
      setStudents((prev) =>
        prev.map((s) => ((s.userId ?? s.id) === userId ? { ...s, isActive: nextActive } : s))
      );
    } else {
      setMentors((prev) =>
        prev.map((m) => ((m.userId ?? m.id) === userId ? { ...m, isActive: nextActive } : m))
      );
    }
    setToast(nextActive ? "Account reactivated." : "Account deactivated.");
  }

  async function handleAssignMentor(studentId: string) {
    const mentorId = selectedMentorByStudent[studentId] || mentors[0]?.id;
    if (!mentorId) return;

    if (!previewMode) {
      const res = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, mentorId }),
      });
      if (!res.ok) {
        const err = await res.json();
        setToast(err.error ?? "Failed to assign mentor.");
        return;
      }
    }

    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, assignedMentorId: mentorId } : s))
    );
    const mentorName = mentors.find((m) => m.id === mentorId)?.fullName ?? "mentor";
    setToast(`Student assigned to ${mentorName}.`);
  }

  async function handleLeadStatusChange(
    leadId: string,
    status: AdminLeadItem["status"]
  ) {
    if (!previewMode) {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leadId, status }),
      });
      if (!res.ok) {
        setToast("Could not update lead status.");
        return;
      }
    }

    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status } : l))
    );
    setToast(`Lead marked as ${status}.`);
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!resetTarget || newPassword.length < 6) return;

    if (previewMode) {
      setResetMessage(`Preview Mode: password reset simulated for +91 ${resetTarget.mobile}.`);
      setNewPassword("");
      return;
    }

    setResetSubmitting(true);
    setResetMessage(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: resetTarget.userId, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResetMessage(data.error ?? "Failed to reset password.");
        return;
      }
      setResetMessage(`Password updated for +91 ${resetTarget.mobile}.`);
      setNewPassword("");
    } finally {
      setResetSubmitting(false);
    }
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
      subtitle="Manage accounts (mobile + password), leads, SLA alerts, assignments, and chat audits."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      currentUserId={currentUserId}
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
                New Leads
              </p>
              <p className="text-3xl font-black text-[#F45B26] mt-2">
                {newLeadsCount}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                SLA Alerts
              </p>
              <p className="text-3xl font-black text-[#D12052] mt-2">
                {displaySlaAlerts}
              </p>
            </div>
          </div>

          <section className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#D12052]" />
              Active Alerts
            </h2>
            {displaySlaAlerts === 0 && unassignedStudents.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No urgent alerts right now. Everything is running smoothly.
              </p>
            ) : (
              <div className="space-y-3">
                {displaySlaAlerts > 0 && (
                  <div className="rounded-xl border border-[#D12052]/35 bg-[#D12052]/10 px-4 py-3 text-sm text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span>
                      <strong>8-Hour SLA alert:</strong> {displaySlaAlerts} submission(s) waiting over 6 hours for mentor review.
                    </span>
                  </div>
                )}
                {unassignedStudents.length > 0 && (
                  <div className="rounded-xl border border-[#F8DE22]/30 bg-[#F8DE22]/10 px-4 py-3 text-sm text-[#F8DE22] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span>
                      <strong>{unassignedStudents.length} unassigned student(s)</strong> waiting for a primary mentor.
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("assign")}
                      className="text-xs font-black underline cursor-pointer"
                    >
                      Assign now
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === "leads" && (
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-white">
            Career Clarity &amp; Discovery Week Leads
          </h2>
          {leads.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
              No leads submitted yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-white">{lead.fullName}</h3>
                      <p className="text-xs text-zinc-400">
                        Class {lead.classLevel} • {lead.board} • +91 {lead.mobile}
                      </p>
                    </div>
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        handleLeadStatusChange(
                          lead.id,
                          e.target.value as AdminLeadItem["status"]
                        )
                      }
                      className="rounded-lg bg-zinc-950 border border-white/15 px-2.5 py-1 text-xs font-bold text-zinc-200 capitalize"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div className="text-xs text-zinc-300 space-y-1">
                    <p>
                      <span className="text-zinc-500">Father:</span> {lead.fatherName}
                    </p>
                    <p>
                      <span className="text-zinc-500">Address:</span> {lead.address}
                    </p>
                    {lead.selectedPlan && (
                      <p className="text-[#F8DE22] font-semibold">
                        Plan: {lead.selectedPlan}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 text-xs">
                    <span className="text-zinc-500">{lead.createdAt}</span>
                    <div className="flex items-center gap-3">
                      <a
                        href={`https://wa.me/91${lead.mobile}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#25D366] hover:underline"
                      >
                        WhatsApp
                      </a>
                      {lead.status !== "converted" && (
                        <button
                          type="button"
                          onClick={() => {
                            setCreatePrefill({
                              leadId: lead.id,
                              fullName: lead.fullName,
                              mobile: lead.mobile,
                              classLevel: String(lead.classLevel),
                              board: lead.board,
                              fatherName: lead.fatherName,
                              address: lead.address,
                            });
                            setActiveTab("create");
                          }}
                          className="rounded-lg bg-[#F8DE22]/15 border border-[#F8DE22]/30 px-2.5 py-1 font-bold text-[#F8DE22] hover:bg-[#F8DE22]/25 cursor-pointer"
                        >
                          Convert → Account
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "plans" && (
        <div className="space-y-6">
          <form
            onSubmit={handleRecordSubscription}
            className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-white">
              Record Manual UPI Payment
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select
                required
                value={subStudentId}
                onChange={(e) => setSubStudentId(e.target.value)}
                className="rounded-xl bg-zinc-950 border border-white/10 px-3.5 py-2.5 text-base sm:text-sm text-white"
              >
                {students.length === 0 ? (
                  <option value="">No students yet</option>
                ) : (
                  students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} (+91 {s.mobile})
                    </option>
                  ))
                )}
              </select>
              <select
                value={subPresetIdx}
                onChange={(e) => setSubPresetIdx(Number(e.target.value))}
                className="rounded-xl bg-zinc-950 border border-white/10 px-3.5 py-2.5 text-base sm:text-sm text-white"
              >
                {PLAN_PRESETS.map((p, idx) => (
                  <option key={p.name} value={idx}>
                    {p.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="UPI Ref / Transaction ID (optional)"
                value={subUpiRef}
                onChange={(e) => setSubUpiRef(e.target.value)}
                className="rounded-xl bg-zinc-950 border border-white/10 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600"
              />
            </div>
            <button
              type="submit"
              disabled={subSaving || students.length === 0}
              className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50 cursor-pointer"
            >
              {subSaving ? "Saving..." : "Activate Plan"}
            </button>
          </form>

          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-3">
            <h3 className="text-base font-extrabold text-white">
              Active &amp; Recent Subscriptions ({subscriptions.length})
            </h3>
            {subscriptions.length === 0 ? (
              <p className="text-sm text-zinc-400">No subscriptions recorded yet.</p>
            ) : (
              <div className="divide-y divide-white/5">
                {subscriptions.map((sub) => {
                  const daysLeft = getDaysUntil(sub.endDate);
                  const expiringSoon = sub.status === "active" && daysLeft <= 7;
                  return (
                    <div
                      key={sub.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-bold text-white flex flex-wrap items-center gap-2">
                          <span>
                            {sub.studentName} — {sub.planName}
                          </span>
                          {expiringSoon && (
                            <span className="rounded-full bg-[#F8DE22]/20 text-[#F8DE22] px-2 py-0.5 text-[10px] font-bold">
                              Expiring soon
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-zinc-400">
                          ₹{sub.amountInr} • {sub.startDate} to {sub.endDate}
                          {sub.upiRef ? ` • Ref: ${sub.upiRef}` : ""}
                        </p>
                      </div>
                      <select
                        value={sub.status}
                        onChange={(e) =>
                          handleSubscriptionStatusChange(
                            sub.id,
                            e.target.value as AdminSubscriptionItem["status"]
                          )
                        }
                        className="w-fit rounded-lg bg-zinc-950 border border-white/15 px-2.5 py-1 text-xs font-bold uppercase text-zinc-200"
                      >
                        <option value="trial">Trial</option>
                        <option value="active">Active</option>
                        <option value="expired">Expired</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "create" && (
        <div className="max-w-3xl">
          <AdminCreateUserForm
            key={createPrefill?.leadId ?? "blank"}
            prefill={createPrefill}
            onCreated={(user) => {
              if (user.role === "student") {
                setStudents((prev) => [
                  {
                    id: user.id,
                    userId: user.id,
                    fullName: user.fullName,
                    mobile: user.phone,
                    classLevel: Number(createPrefill?.classLevel ?? 10),
                    schoolName: "",
                    city: "",
                    growthLevel: "Explorer",
                    consistencyScore: 0,
                    streakDays: 0,
                    lastActive: "Just created",
                    assignedMentorId: null,
                  },
                  ...prev,
                ]);
              }
              if (createPrefill?.leadId) {
                void handleLeadStatusChange(createPrefill.leadId, "converted");
                setCreatePrefill(null);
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
                        Class {student.classLevel} • {student.city || "India"} •{" "}
                        <span className="text-[#F8DE22] font-semibold">
                          {student.growthLevel}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTarget({
                          userId: student.userId ?? student.id,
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
                          userId: mentor.userId ?? mentor.id,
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
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => {
                    const active = student.isActive !== false;
                    return (
                      <tr key={student.id} className="border-b border-white/5 text-zinc-300">
                        <td className="py-3.5 pr-4 font-bold text-white">{student.fullName}</td>
                        <td className="py-3.5 pr-4 font-mono text-xs">+91 {student.mobile}</td>
                        <td className="py-3.5 pr-4 text-xs">
                          Class {student.classLevel} • {student.city || "India"}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="rounded-full bg-[#F8DE22]/15 text-[#F8DE22] px-2.5 py-0.5 text-[11px] font-bold">
                            {student.growthLevel}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleUserActive(
                                student.userId ?? student.id,
                                "student",
                                active
                              )
                            }
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                              active
                                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                                : "bg-[#D12052]/15 border-[#D12052]/30 text-rose-300"
                            }`}
                          >
                            {active ? "Active" : "Paused"}
                          </button>
                        </td>
                        <td className="py-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget({
                                userId: student.userId ?? student.id,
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
                    );
                  })}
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
                              userId: mentor.userId ?? mentor.id,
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-white">
              {showAllAssign ? "Assign / Reassign Primary Mentor" : "Unassigned Discovery Week Students"}
            </h2>
            <button
              type="button"
              onClick={() => setShowAllAssign((prev) => !prev)}
              className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-zinc-200 hover:bg-white/10 cursor-pointer"
            >
              {showAllAssign ? "Show Unassigned Only" : "Show All (Reassign)"}
            </button>
          </div>
          {(showAllAssign ? students : unassignedStudents).length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
              All students are currently assigned to a mentor!
            </div>
          ) : mentors.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
              Create at least one mentor account first before assigning students.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(showAllAssign ? students : unassignedStudents).map((student) => (
                <div
                  key={student.id}
                  className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4"
                >
                  <div>
                    <h3 className="text-lg font-extrabold text-white">
                      {student.fullName}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Class {student.classLevel} • {student.schoolName || "School"} • {student.city || "India"}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select
                      value={
                        selectedMentorByStudent[student.id] ??
                        student.assignedMentorId ??
                        mentors[0]?.id ??
                        ""
                      }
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
                          {mentor.fullName} ({mentor.expertise[0] || "Mentor"})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAssignMentor(student.id)}
                      className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
                    >
                      {student.assignedMentorId ? "Reassign" : "Assign"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "audit" && (() => {
        const filteredAudit = auditMessages.filter((m) => {
          const q = auditSearch.trim().toLowerCase();
          if (!q) return true;
          return (
            m.senderName.toLowerCase().includes(q) ||
            m.partnerName.toLowerCase().includes(q) ||
            m.content.toLowerCase().includes(q)
          );
        });
        const shownAudit = filteredAudit.slice(0, visibleAuditCount);
        return (
          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-white">
                Chat Audit Log (Read-Only)
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter by name or message..."
                  value={auditSearch}
                  onChange={(e) => {
                    setAuditSearch(e.target.value);
                    setVisibleAuditCount(20);
                  }}
                  className="w-full rounded-xl bg-zinc-950/90 border border-white/10 pl-10 pr-4 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D12052]"
                />
              </div>
            </div>
            {shownAudit.length === 0 ? (
              <p className="text-sm text-zinc-400">No matching messages found.</p>
            ) : (
              <div className="space-y-3">
                {shownAudit.map((msg) => (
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
                {filteredAudit.length > visibleAuditCount && (
                  <button
                    type="button"
                    onClick={() => setVisibleAuditCount((c) => c + 20)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-zinc-200 hover:bg-white/10 cursor-pointer"
                  >
                    Load More ({filteredAudit.length - visibleAuditCount} remaining)
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })()}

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
                  disabled={resetSubmitting}
                  className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer"
                >
                  {resetSubmitting ? "Saving..." : "Save Password"}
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
