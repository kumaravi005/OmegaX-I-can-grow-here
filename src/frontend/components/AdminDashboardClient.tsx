"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
  GraduationCap,
  Inbox,
  KeyRound,
  Layers,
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
import type { CohortGroupData } from "@/frontend/components/CohortGroupPanel";
import { Toast } from "@/frontend/components/Toast";
import { getDaysUntil } from "@/backend/lib/time";
import {
  CAREER_TRACKS,
  getTrackMeta,
  type CareerTrack,
} from "@/backend/lib/tracks";
import {
  MOCK_COHORTS,
  MOCK_MENTOR_LINKS,
  MOCK_MENTORS,
  MOCK_MESSAGES,
  MOCK_STUDENTS,
  SUBJECT_PRESETS,
  type MentorSummary,
  type StudentMentorLink,
  type StudentSummary,
} from "@/frontend/lib/mock-data";

export interface AdminLeadItem {
  id: string;
  fullName: string;
  classLevel: number;
  board: string;
  careerTrack?: CareerTrack;
  boardFocus?: boolean;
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
  initialCohorts?: CohortGroupData[];
  initialMentorLinks?: StudentMentorLink[];
  slaAlertsCount?: number;
  slaSummaryText?: string;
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
  { label: "3-Month Growth Pass (₹1,499)", name: "3-Month Growth Pass", amount: 1499, days: 90 },
  { label: "6-Month Transformation (₹2,499)", name: "6-Month Transformation", amount: 2499, days: 180 },
  { label: "1-Year Mastery Pass (₹4,499)", name: "1-Year Mastery Pass", amount: 4499, days: 365 },
  { label: "1-Year Split — Part 1 (₹2,350 / 60d)", name: "1-Year Mastery (Split 1/2)", amount: 2350, days: 60 },
  { label: "1-Year Split — Part 2 (₹2,349 / 305d)", name: "1-Year Mastery (Split 2/2)", amount: 2349, days: 305 },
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
  initialCohorts,
  initialMentorLinks,
  slaAlertsCount,
  slaSummaryText,
  previewMode = false,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [students, setStudents] = useState<StudentSummary[]>(
    previewMode ? MOCK_STUDENTS : (initialStudents ?? [])
  );
  const [mentorLinks, setMentorLinks] = useState<StudentMentorLink[]>(
    previewMode ? MOCK_MENTOR_LINKS : (initialMentorLinks ?? [])
  );
  const [selectedSubjectByStudent, setSelectedSubjectByStudent] = useState<Record<string, string>>({});
  const [customSubjectByStudent, setCustomSubjectByStudent] = useState<Record<string, string>>({});
  const [primaryToggleByStudent, setPrimaryToggleByStudent] = useState<Record<string, boolean>>({});
  const [cohorts, setCohorts] = useState<CohortGroupData[]>(
    previewMode ? MOCK_COHORTS : (initialCohorts ?? [])
  );
  const [mentors, setMentors] = useState<MentorSummary[]>(
    previewMode ? MOCK_MENTORS : (initialMentors ?? [])
  );
  const [auditSearch, setAuditSearch] = useState("");
  const [visibleAuditCount, setVisibleAuditCount] = useState(20);
  const [showAllAssign, setShowAllAssign] = useState(true);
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
  const displaySlaDetail = previewMode
    ? "Ankit Yadav (6.2h waiting)"
    : slaSummaryText;
  const activeSubscriptions = subscriptions.filter((sub) => sub.status === "active");
  const activeRevenueInr = activeSubscriptions.reduce((sum, sub) => sum + sub.amountInr, 0);
  const expiringSoonCount = activeSubscriptions.filter(
    (sub) => getDaysUntil(sub.endDate) <= 7
  ).length;
  const avgStudentsPerMentor =
    mentors.length > 0 ? (students.length / mentors.length).toFixed(1) : "0";
  const recentLeads = leads.slice(0, 3);

  const navItems: NavItem[] = [
    {
      id: "overview",
      label: "Overview",
      mobileLabel: "Home",
      icon: ShieldAlert,
      badge: displaySlaAlerts,
      badgeTone: "#D12052",
    },
    {
      id: "leads",
      label: "Leads",
      mobileLabel: "Leads",
      section: "Operations",
      icon: Inbox,
      badge: newLeadsCount,
      badgeTone: "#F8DE22",
    },
    {
      id: "plans",
      label: "Plans & UPI",
      mobileLabel: "Plans",
      section: "Operations",
      icon: CreditCard,
    },
    {
      id: "users",
      label: "Users",
      mobileLabel: "Users",
      section: "People",
      icon: Users,
    },
    {
      id: "create",
      label: "Create User",
      mobileLabel: "Create",
      section: "People",
      icon: UserPlus,
    },
    {
      id: "assign",
      label: "Assignments",
      mobileLabel: "Assign",
      section: "People",
      icon: Link2,
      badge: unassignedStudents.length,
      badgeTone: "#F8DE22",
    },
    {
      id: "cohorts",
      label: "Cohort Groups",
      mobileLabel: "Groups",
      section: "People",
      icon: Layers,
    },
    {
      id: "audit",
      label: "Chat Audit",
      mobileLabel: "Audit",
      section: "Safety",
      icon: MessageSquare,
    },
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

  async function handleAssignCohortMentor(
    cohortId: string,
    mentorId: string | null
  ) {
    if (!previewMode) {
      const res = await fetch("/api/admin/cohorts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cohortId, mentorId }),
      });
      if (!res.ok) {
        const err = await res.json();
        setToast(err.error ?? "Could not assign cohort mentor.");
        return;
      }
    }
    setCohorts((prev) =>
      prev.map((c) => (c.id === cohortId ? { ...c, mentorId } : c))
    );
    const label = mentorId
      ? mentors.find((m) => m.id === mentorId)?.fullName ?? "mentor"
      : "No mentor";
    setToast(`Cohort mentor updated: ${label}.`);
  }

  async function handleSwitchStudentTrack(
    studentId: string,
    careerTrack: CareerTrack
  ) {
    if (!previewMode) {
      const res = await fetch("/api/admin/cohorts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, careerTrack }),
      });
      if (!res.ok) {
        const err = await res.json();
        setToast(err.error ?? "Could not switch track.");
        return;
      }
    }
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              careerTrack,
              boardFocus:
                careerTrack === "board_excellence" ? true : s.boardFocus,
            }
          : s
      )
    );
    setToast(`Updated student track to ${getTrackMeta(careerTrack).shortLabel}.`);
  }

  async function handleAssignMentor(studentId: string) {
    const mentorId = selectedMentorByStudent[studentId] || mentors[0]?.id;
    if (!mentorId) return;
    const presetSubject = selectedSubjectByStudent[studentId] ?? "Maths";
    const customSubject = (customSubjectByStudent[studentId] ?? "").trim();
    const subject = customSubject || presetSubject;
    const existingForStudent = mentorLinks.filter((l) => l.studentId === studentId);
    const isPrimary =
      primaryToggleByStudent[studentId] ?? existingForStudent.length === 0;

    if (!previewMode) {
      const res = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, mentorId, subject, isPrimary }),
      });
      if (!res.ok) {
        const err = await res.json();
        setToast(err.error ?? "Failed to assign mentor.");
        return;
      }
    }

    const mentorName = mentors.find((m) => m.id === mentorId)?.fullName ?? "Mentor";
    setMentorLinks((prev) => {
      const filtered = prev.filter(
        (l) => !(l.studentId === studentId && l.mentorId === mentorId)
      );
      const updated = isPrimary
        ? filtered.map((l) =>
            l.studentId === studentId ? { ...l, isPrimary: false } : l
          )
        : filtered;
      return [
        ...updated,
        { studentId, mentorId, mentorName, subject, isPrimary },
      ];
    });
    if (isPrimary) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId ? { ...s, assignedMentorId: mentorId } : s
        )
      );
    }
    setCustomSubjectByStudent((prev) => ({ ...prev, [studentId]: "" }));
    setToast(`Assigned ${mentorName} for ${subject}.`);
  }

  async function handleRemoveMentorLink(
    studentId: string,
    mentorId: string,
    mentorName: string,
    subject: string
  ) {
    if (!previewMode) {
      const res = await fetch("/api/admin/assignments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, mentorId }),
      });
      if (!res.ok) {
        const err = await res.json();
        setToast(err.error ?? "Could not remove mentor.");
        return;
      }
    }

    const remaining = mentorLinks.filter(
      (l) => !(l.studentId === studentId && l.mentorId === mentorId)
    );
    setMentorLinks(remaining);
    const nextPrimary =
      remaining.find((l) => l.studentId === studentId && l.isPrimary) ??
      remaining.find((l) => l.studentId === studentId) ??
      null;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, assignedMentorId: nextPrimary?.mentorId ?? null }
          : s
      )
    );
    setToast(`Removed ${mentorName} (${subject}).`);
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
      subtitle="Monitor students, mentors, leads, revenue, and pending reviews."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      currentUserId={currentUserId}
      previewMode={previewMode}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Actionable KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => {
                setUserTableTab("students");
                setActiveTab("users");
              }}
              className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs hover:border-indigo-300 transition text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Students</p>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <GraduationCap className="h-4 w-4" />
                </span>
              </div>
              <p className="text-2xl font-semibold text-slate-900 mt-3 tabular-nums tracking-tight">
                {students.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {unassignedStudents.length === 0
                  ? "All assigned to mentors"
                  : `${unassignedStudents.length} awaiting mentor`}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setUserTableTab("mentors");
                setActiveTab("users");
              }}
              className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs hover:border-indigo-300 transition text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">Mentors</p>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <Users className="h-4 w-4" />
                </span>
              </div>
              <p className="text-2xl font-semibold text-slate-900 mt-3 tabular-nums tracking-tight">
                {mentors.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Avg {avgStudentsPerMentor} students / mentor
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("leads")}
              className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs hover:border-indigo-300 transition text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">New Leads</p>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Inbox className="h-4 w-4" />
                </span>
              </div>
              <p className="text-2xl font-semibold text-slate-900 mt-3 tabular-nums tracking-tight">
                {newLeadsCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {newLeadsCount === 0 ? "Inbox cleared" : "Ready for follow-up"}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("audit")}
              className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs hover:border-rose-300 transition text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">SLA Alerts</p>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-4 w-4" />
                </span>
              </div>
              <p className={`text-2xl font-semibold mt-3 tabular-nums tracking-tight ${displaySlaAlerts > 0 ? "text-rose-600" : "text-slate-900"}`}>
                {displaySlaAlerts}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {displaySlaAlerts === 0 ? "All reviews on track" : "Waiting over 6 hrs"}
              </p>
            </button>
          </div>

          {/* Active Alerts */}
          <section className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-500" />
              Active Alerts
            </h2>
            {displaySlaAlerts === 0 && unassignedStudents.length === 0 ? (
              <p className="text-xs text-slate-500">
                No urgent alerts right now.
              </p>
            ) : (
              <div className="space-y-2">
                {displaySlaAlerts > 0 && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs flex items-center justify-between gap-3">
                    <span className="text-rose-900 min-w-0 truncate">
                      <strong className="font-semibold">SLA Alert:</strong>{" "}
                      {displaySlaAlerts} late
                      {displaySlaDetail ? ` (${displaySlaDetail})` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("audit")}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
                    >
                      Audit
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
                {unassignedStudents.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs flex items-center justify-between gap-3">
                    <span className="text-amber-900 min-w-0 truncate">
                      <strong className="font-semibold">
                        {unassignedStudents.length} unassigned
                      </strong>{" "}
                      {unassignedStudents.length === 1 ? "student" : "students"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("assign")}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
                    >
                      Assign
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 2-Column Overview Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Quick Actions + Recent Leads */}
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCreatePrefill(null);
                    setActiveTab("create");
                  }}
                  className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 shadow-xs px-3 py-3 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <UserPlus className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span className="truncate">Create User</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("plans")}
                  className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 shadow-xs px-3 py-3 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <CreditCard className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="truncate">Record UPI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("assign")}
                  className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 shadow-xs px-3 py-3 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Link2 className="h-4 w-4 text-amber-600 shrink-0" />
                  <span className="truncate">Assign Mentor</span>
                </button>
              </div>

              <section className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Recent Leads
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("leads")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
                  >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {recentLeads.length === 0 ? (
                  <p className="text-sm text-slate-500 py-3">
                    No Discovery Week leads yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recentLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {lead.fullName}
                            <span className="ml-2 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                              {lead.status}
                            </span>
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Class {lead.classLevel} • {lead.board} • +91 {lead.mobile}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 text-xs">
                          <a
                            href={`https://wa.me/91${lead.mobile}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-emerald-700 hover:underline"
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
                                  careerTrack: lead.careerTrack,
                                  boardFocus: lead.boardFocus,
                                  fatherName: lead.fatherName,
                                  address: lead.address,
                                });
                                setActiveTab("create");
                              }}
                              className="rounded-lg bg-slate-900 px-2.5 py-1 font-semibold text-white hover:bg-slate-800 cursor-pointer"
                            >
                              Convert
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Right: Revenue Snapshot + Mentor Workload */}
            <div className="lg:col-span-5 space-y-5">
              <section className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Revenue Snapshot
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("plans")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
                  >
                    Manage
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                    <p className="text-[10px] font-medium uppercase text-slate-500">
                      Active UPI
                    </p>
                    <p className="text-base font-semibold text-emerald-700 mt-1 tabular-nums">
                      ₹{activeRevenueInr.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                    <p className="text-[10px] font-medium uppercase text-slate-500">
                      Active Plans
                    </p>
                    <p className="text-base font-semibold text-slate-900 mt-1 tabular-nums">
                      {activeSubscriptions.length}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                    <p className="text-[10px] font-medium uppercase text-slate-500">
                      Expiring 7d
                    </p>
                    <p
                      className={`text-base font-semibold mt-1 tabular-nums ${
                        expiringSoonCount > 0 ? "text-amber-600" : "text-slate-500"
                      }`}
                    >
                      {expiringSoonCount}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Mentor Workload
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setUserTableTab("mentors");
                      setActiveTab("users");
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
                  >
                    All mentors
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {mentors.length === 0 ? (
                  <p className="text-sm text-slate-500">No mentors added yet.</p>
                ) : (
                  <div className="space-y-3">
                    {mentors.slice(0, 4).map((mentor) => {
                      const assignedCount = students.filter(
                        (s) => s.assignedMentorId === mentor.id
                      ).length;
                      const pct = Math.min(100, Math.round((assignedCount / 10) * 100));
                      return (
                        <div key={mentor.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-900 truncate">
                              {mentor.fullName}
                            </span>
                            <span className="text-slate-500 shrink-0 tabular-nums">
                              {assignedCount} / 10
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-indigo-600"
                              style={{ width: `${Math.max(assignedCount > 0 ? 8 : 0, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {activeTab === "leads" && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Career Clarity &amp; Discovery Week Leads
          </h2>
          {leads.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
              No leads submitted yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">{lead.fullName}</h3>
                      <p className="text-xs text-slate-500">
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
                      className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 capitalize"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p>
                      <span className="text-slate-400">Father:</span> {lead.fatherName}
                    </p>
                    <p>
                      <span className="text-slate-400">Address:</span> {lead.address}
                    </p>
                    {lead.selectedPlan && (
                      <p className="text-indigo-700 font-medium">
                        Plan: {lead.selectedPlan}
                      </p>
                    )}
                    <p className="flex items-center gap-1.5 flex-wrap">
                      <span className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                        {getTrackMeta(lead.careerTrack).shortLabel}
                      </span>
                      {lead.boardFocus && (
                        <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                          Board Focus
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-400">{lead.createdAt}</span>
                    <div className="flex items-center gap-3">
                      <a
                        href={`https://wa.me/91${lead.mobile}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-emerald-700 hover:underline"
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
                          className="rounded-lg bg-slate-900 px-2.5 py-1 font-semibold text-white hover:bg-slate-800 cursor-pointer"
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
        <div className="space-y-5">
          <form
            onSubmit={handleRecordSubscription}
            className="rounded-xl bg-white p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900">
              Record Manual UPI Payment
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                required
                value={subStudentId}
                onChange={(e) => setSubStudentId(e.target.value)}
                className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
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
                className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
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
                className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
            <button
              type="submit"
              disabled={subSaving || students.length === 0}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              {subSaving ? "Saving..." : "Activate Plan"}
            </button>
          </form>

          <div className="rounded-xl bg-white p-5 sm:p-6 border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Active &amp; Recent Subscriptions ({subscriptions.length})
            </h3>
            {subscriptions.length === 0 ? (
              <p className="text-sm text-slate-500">No subscriptions recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {subscriptions.map((sub) => {
                  const daysLeft = getDaysUntil(sub.endDate);
                  const expiringSoon = sub.status === "active" && daysLeft <= 7;
                  return (
                    <div
                      key={sub.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 flex flex-wrap items-center gap-2">
                          <span>
                            {sub.studentName} — {sub.planName}
                          </span>
                          {expiringSoon && (
                            <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 text-[10px] font-semibold">
                              Expiring soon
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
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
                        className="w-fit rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium uppercase text-slate-700"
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
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-6 border-b border-slate-200 sm:border-b-0">
              <button
                type="button"
                onClick={() => setUserTableTab("students")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  userTableTab === "students"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Students ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setUserTableTab("mentors")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  userTableTab === "mentors"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                Mentors ({mentors.length})
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or mobile..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg bg-white border border-slate-200 pl-9 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          {/* Mobile stacked user cards */}
          <div className="md:hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs">
            {userTableTab === "students"
              ? filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{student.fullName}</p>
                      <p className="text-xs font-mono text-slate-500">+91 {student.mobile}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Class {student.classLevel} • {student.city || "India"} •{" "}
                        <span className="text-indigo-600 font-semibold">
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
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                      Reset
                    </button>
                  </div>
                ))
              : filteredMentors.map((mentor) => (
                  <div
                    key={mentor.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{mentor.fullName}</p>
                      <p className="text-xs font-mono text-slate-500">+91 {mentor.mobile}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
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
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                      Reset
                    </button>
                  </div>
                ))}
          </div>

          {/* Desktop data table */}
          <div className="hidden md:block rounded-xl bg-white border border-slate-200 shadow-xs overflow-x-auto">
            {userTableTab === "students" ? (
              <table className="w-full text-left text-sm min-w-[600px]">
                <thead className="bg-slate-50/80 border-b border-slate-200">
                  <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-5 pr-4">Name</th>
                    <th className="py-3 pr-4">Mobile</th>
                    <th className="py-3 pr-4">Class / City</th>
                    <th className="py-3 pr-4">Level</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((student) => {
                    const active = student.isActive !== false;
                    return (
                      <tr key={student.id} className="text-slate-600 hover:bg-slate-50/60">
                        <td className="py-3 pl-5 pr-4 font-semibold text-slate-900">{student.fullName}</td>
                        <td className="py-3 pr-4 font-mono text-xs">+91 {student.mobile}</td>
                        <td className="py-3 pr-4 text-xs">
                          Class {student.classLevel} • {student.city || "India"}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-0.5 text-[11px] font-semibold">
                            {student.growthLevel}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleUserActive(
                                student.userId ?? student.id,
                                "student",
                                active
                              )
                            }
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                              active
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : "bg-rose-50 border-rose-200 text-rose-700"
                            }`}
                          >
                            {active ? "Active" : "Paused"}
                          </button>
                        </td>
                        <td className="py-3 pr-5">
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
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5 text-slate-500" />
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
                <thead className="bg-slate-50/80 border-b border-slate-200">
                  <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-5 pr-4">Mentor</th>
                    <th className="py-3 pr-4">Mobile</th>
                    <th className="py-3 pr-4">Expertise</th>
                    <th className="py-3 pr-5">Password</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMentors.map((mentor) => (
                    <tr key={mentor.id} className="text-slate-600 hover:bg-slate-50/60">
                      <td className="py-3 pl-5 pr-4 font-semibold text-slate-900">{mentor.fullName}</td>
                      <td className="py-3 pr-4 font-mono text-xs">+91 {mentor.mobile}</td>
                      <td className="py-3 pr-4 text-xs">{mentor.expertise.join(", ")}</td>
                      <td className="py-3 pr-5">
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
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <KeyRound className="h-3.5 w-3.5 text-slate-500" />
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
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Subject-wise Teacher Assignments
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Assign multiple teachers per student (e.g. Maths, Science, English). Each teacher strictly sees only their own subject and private chat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllAssign((prev) => !prev)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {showAllAssign ? "Show Unassigned Only" : "Show All Students"}
            </button>
          </div>
          {(showAllAssign ? students : unassignedStudents).length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
              All students have at least one teacher assigned!
            </div>
          ) : mentors.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
              Create at least one mentor account first before assigning students.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(showAllAssign ? students : unassignedStudents).map((student) => {
                const links = mentorLinks.filter((l) => l.studentId === student.id);
                const selectedSubject = selectedSubjectByStudent[student.id] ?? "Maths";
                const isPrimaryChecked =
                  primaryToggleByStudent[student.id] ?? links.length === 0;
                return (
                  <div
                    key={student.id}
                    className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">
                          {student.fullName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Class {student.classLevel} • {student.board ?? "CBSE"} • {student.city || "India"}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                        {links.length} {links.length === 1 ? "teacher" : "teachers"}
                      </span>
                    </div>

                    {/* Assigned Teachers List */}
                    {links.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {links.map((l) => (
                          <span
                            key={`${l.studentId}-${l.mentorId}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-[11px] font-medium text-indigo-900"
                          >
                            <span className="font-semibold">{l.mentorName}</span>
                            <span className="text-indigo-600">• {l.subject}</span>
                            {l.isPrimary && (
                              <span className="rounded bg-white px-1 py-0.5 text-[9px] font-semibold text-slate-700 border border-indigo-200">
                                Primary
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveMentorLink(
                                  l.studentId,
                                  l.mentorId,
                                  l.mentorName,
                                  l.subject
                                )
                              }
                              aria-label={`Remove ${l.mentorName} (${l.subject})`}
                              className="text-indigo-400 hover:text-rose-600 cursor-pointer ml-0.5"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                        No teacher assigned yet.
                      </p>
                    )}

                    {/* Add / Update Subject Teacher */}
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          aria-label={`Teacher for ${student.fullName}`}
                          value={
                            selectedMentorByStudent[student.id] ??
                            mentors[0]?.id ??
                            ""
                          }
                          onChange={(e) =>
                            setSelectedMentorByStudent((prev) => ({
                              ...prev,
                              [student.id]: e.target.value,
                            }))
                          }
                          className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                          {mentors.map((mentor) => (
                            <option key={mentor.id} value={mentor.id}>
                              {mentor.fullName}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label={`Subject for ${student.fullName}`}
                          value={selectedSubject}
                          onChange={(e) =>
                            setSelectedSubjectByStudent((prev) => ({
                              ...prev,
                              [student.id]: e.target.value,
                            }))
                          }
                          className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
                        >
                          {SUBJECT_PRESETS.map((sub) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          type="text"
                          value={customSubjectByStudent[student.id] ?? ""}
                          onChange={(e) =>
                            setCustomSubjectByStudent((prev) => ({
                              ...prev,
                              [student.id]: e.target.value,
                            }))
                          }
                          placeholder="Custom subject (optional)"
                          className="flex-1 min-w-[140px] rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                        />
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isPrimaryChecked}
                            onChange={(e) =>
                              setPrimaryToggleByStudent((prev) => ({
                                ...prev,
                                [student.id]: e.target.checked,
                              }))
                            }
                            className="accent-indigo-600"
                          />
                          Primary
                        </label>
                        <button
                          type="button"
                          onClick={() => handleAssignMentor(student.id)}
                          className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                        >
                          Add Teacher
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "cohorts" && (
        <div className="space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Cohort Groups (Class Band + Career Track)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Students are auto-grouped by class band (`8–9`, `10`, `11–12`) and career goal. Board Excellence keeps Class 10 &amp; 12 separate by CBSE/BSEB.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cohorts.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 md:col-span-3">
                No cohorts created yet — cohorts are auto-created when students are added.
              </div>
            ) : (
              cohorts.map((coh) => (
                <div
                  key={coh.id}
                  className="rounded-xl bg-white border border-slate-200 shadow-xs p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                        {getTrackMeta(coh.careerTrack).shortLabel}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                        {coh.name}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                      {coh.members.length} students
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                    {coh.members.map((m) => (
                      <span
                        key={m.studentId}
                        className="rounded-md bg-slate-50 border border-slate-200 px-2 py-0.5 text-[11px] text-slate-700"
                      >
                        {m.fullName}
                      </span>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-500 shrink-0">
                      Mentor
                    </span>
                    <select
                      aria-label={`Mentor for ${coh.name}`}
                      value={coh.mentorId ?? ""}
                      onChange={(e) =>
                        handleAssignCohortMentor(
                          coh.id,
                          e.target.value || null
                        )
                      }
                      className="flex-1 min-w-0 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">Unassigned</option>
                      {mentors.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/70">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Switch Student Track / Group
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {students.map((s) => (
                <div
                  key={s.id}
                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {s.fullName}
                      {s.boardFocus && (
                        <span className="ml-2 rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                          Board Focus
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">
                      Class {s.classLevel} • {s.board ?? "CBSE"}
                    </p>
                  </div>
                  <select
                    value={s.careerTrack ?? "explorer"}
                    onChange={(e) =>
                      handleSwitchStudentTrack(s.id, e.target.value as CareerTrack)
                    }
                    className="w-full sm:w-56 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    {CAREER_TRACKS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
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
          <div className="rounded-xl bg-white p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900">
                Chat Audit Log (Read-Only)
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter by name or message..."
                  value={auditSearch}
                  onChange={(e) => {
                    setAuditSearch(e.target.value);
                    setVisibleAuditCount(20);
                  }}
                  className="w-full rounded-lg bg-white border border-slate-200 pl-9 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
            </div>
            {shownAudit.length === 0 ? (
              <p className="text-sm text-slate-500">No matching messages found.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {shownAudit.map((msg) => (
                  <div
                    key={msg.id}
                    className="py-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                      <span>
                        <strong className="text-slate-900">{msg.senderName}</strong>{" "}
                        <span className="capitalize">({msg.senderRole})</span> →{" "}
                        <strong className="text-slate-700">{msg.partnerName}</strong>
                      </span>
                      <span>{msg.timeLabel}</span>
                    </div>
                    <p className="text-slate-700">{msg.content}</p>
                  </div>
                ))}
                {filteredAudit.length > visibleAuditCount && (
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => setVisibleAuditCount((c) => c + 20)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      Load More ({filteredAudit.length - visibleAuditCount} remaining)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-xs p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  Reset Password
                </p>
                <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                  {resetTarget.name} (+91 {resetTarget.mobile})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="text-slate-400 hover:text-slate-900 cursor-pointer"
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
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              {resetMessage && (
                <p className="text-xs text-emerald-700">{resetMessage}</p>
              )}
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={resetSubmitting}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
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
