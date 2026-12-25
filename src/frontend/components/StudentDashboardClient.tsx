"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  CalendarPlus,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Flame,
  Home,
  MessageSquare,
  Send,
  Settings,
  Trophy,
  Upload,
  Users,
  Video,
  X,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/frontend/components/DashboardShell";
import { ChangePasswordCard } from "@/frontend/components/ChangePasswordCard";
import {
  CohortGroupPanel,
  type CohortGroupData,
} from "@/frontend/components/CohortGroupPanel";
import {
  MentorshipCalendar,
  type CalendarEventItem,
} from "@/frontend/components/MentorshipCalendar";
import { ResourceViewerModal } from "@/frontend/components/ResourceViewerModal";
import { Toast } from "@/frontend/components/Toast";
import { buildGoogleCalendarUrl } from "@/backend/lib/calendar";
import { createClient } from "@/backend/supabase/client";
import { prepareSubmissionFile } from "@/frontend/lib/image-compress";
import {
  GROWTH_LEVELS,
  MOCK_ACHIEVEMENTS,
  MOCK_ASSIGNED_MENTORS,
  MOCK_COHORTS,
  MOCK_MESSAGES,
  MOCK_RESOURCES,
  MOCK_SESSIONS,
  MOCK_STUDENTS,
  MOCK_TASKS,
  type AchievementItem,
  type AssignedMentorItem,
  type ChatMessage,
  type ResourceItem,
  type SessionItem,
  type TaskItem,
} from "@/frontend/lib/mock-data";

interface StudentDashboardClientProps {
  currentUserId?: string;
  studentProfileId?: string;
  mentorUserId?: string;
  mentorName?: string;
  assignedMentors?: AssignedMentorItem[];
  initialUnreadByMentor?: Record<string, number>;
  studentName?: string;
  classLevel?: number;
  city?: string;
  growthLevel?: string;
  consistencyScore?: number;
  streakDays?: number;
  unreadChatCount?: number;
  initialTasks?: TaskItem[];
  initialSessions?: SessionItem[];
  initialMessages?: ChatMessage[];
  initialAchievements?: AchievementItem[];
  initialResources?: ResourceItem[];
  initialCohort?: CohortGroupData | null;
  previewMode?: boolean;
}

const STATUS_META: Record<string, { label: string; badge: string }> = {
  assigned: {
    label: "Assigned",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  submitted: {
    label: "In Review",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
  },
  reviewed: {
    label: "Reviewed",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  overdue: {
    label: "Overdue",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export function StudentDashboardClient({
  currentUserId,
  studentProfileId,
  mentorUserId,
  mentorName,
  assignedMentors,
  initialUnreadByMentor,
  studentName,
  classLevel,
  city,
  growthLevel,
  consistencyScore,
  streakDays,
  unreadChatCount,
  initialTasks,
  initialSessions,
  initialMessages,
  initialAchievements,
  initialResources,
  initialCohort,
  previewMode = false,
}: StudentDashboardClientProps) {
  const defaultStudent = MOCK_STUDENTS[0];
  const displayName = studentName || defaultStudent.fullName;
  const displayClass = classLevel ?? defaultStudent.classLevel;
  const displayCity = city || (previewMode ? defaultStudent.city : "India");
  const displayLevel = growthLevel || (previewMode ? defaultStudent.growthLevel : "Explorer");
  const displayScore = consistencyScore ?? (previewMode ? defaultStudent.consistencyScore : 0);
  const displayStreak = previewMode ? defaultStudent.streakDays : (streakDays ?? 0);

  const mentorsList: AssignedMentorItem[] = useMemo(() => {
    if (previewMode) return MOCK_ASSIGNED_MENTORS;
    if (assignedMentors && assignedMentors.length > 0) return assignedMentors;
    if (mentorUserId) {
      return [
        {
          mentorId: "primary",
          mentorUserId,
          fullName: mentorName || "Primary Mentor",
          subject: "General Mentorship",
          isPrimary: true,
        },
      ];
    }
    return [];
  }, [previewMode, assignedMentors, mentorUserId, mentorName]);

  const [selectedMentorUserId, setSelectedMentorUserId] = useState<string>(
    () =>
      (mentorsList.find((m) => m.isPrimary) ?? mentorsList[0])?.mentorUserId ?? ""
  );
  const activeMentor =
    mentorsList.find((m) => m.mentorUserId === selectedMentorUserId) ??
    mentorsList[0] ??
    null;
  const displayMentorName = activeMentor?.fullName || mentorName || "Mentor";

  const [activeTab, setActiveTab] = useState("overview");
  const [unreadByMentor, setUnreadByMentor] = useState<Record<string, number>>(
    previewMode ? {} : (initialUnreadByMentor ?? {})
  );
  const totalUnreadChat =
    Object.values(unreadByMentor).reduce((a, b) => a + b, 0) ||
    (previewMode ? 0 : (initialUnreadByMentor ? 0 : (unreadChatCount ?? 0)));
  const [sessionView, setSessionView] = useState<"calendar" | "list">("calendar");
  const [tasks, setTasks] = useState<TaskItem[]>(
    previewMode ? MOCK_TASKS.filter((t) => t.studentId === "s-1") : (initialTasks ?? [])
  );
  const sessions: SessionItem[] = useMemo(
    () => (previewMode ? MOCK_SESSIONS : (initialSessions ?? [])),
    [previewMode, initialSessions]
  );
  const achievements: AchievementItem[] = previewMode
    ? MOCK_ACHIEVEMENTS
    : (initialAchievements ?? []);
  const resources: ResourceItem[] = previewMode
    ? MOCK_RESOURCES
    : (initialResources ?? []);
  const myCohort: CohortGroupData | null = previewMode
    ? MOCK_COHORTS[0]
    : (initialCohort ?? null);
  const [growthView, setGrowthView] = useState<"progress" | "resources">("progress");
  const [activeResource, setActiveResource] = useState<ResourceItem | null>(null);
  const [checkinMood, setCheckinMood] = useState<"confident" | "okay" | "stuck">("confident");
  const [checkinHours, setCheckinHours] = useState("10");
  const [checkinNote, setCheckinNote] = useState("");
  const [checkinSaving, setCheckinSaving] = useState(false);
  const [checkinDone, setCheckinDone] = useState(false);
  const [taskFilter, setTaskFilter] = useState<"all" | "assigned" | "submitted" | "reviewed">("all");
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [reflection, setReflection] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submittingTask, setSubmittingTask] = useState(false);
  const [extensionRequestedIds, setExtensionRequestedIds] = useState<string[]>([]);

  const [messages, setMessages] = useState<ChatMessage[]>(
    previewMode
      ? MOCK_MESSAGES.filter((m) => m.partnerId.startsWith("mu-"))
      : (initialMessages ?? [])
  );
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [countdownText, setCountdownText] = useState<string>("Due soon");

  useEffect(() => {
    if (previewMode || !currentUserId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`student-messages-${currentUserId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `receiver_id=eq.${currentUserId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            sender_id: string;
            content: string;
            sent_at: string;
          };
          const senderMentor = mentorsList.find(
            (m) => m.mentorUserId === row.sender_id
          );
          const senderLabel = senderMentor?.fullName ?? "Mentor";
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [
              ...prev,
              {
                id: row.id,
                senderRole: "mentor",
                senderName: senderLabel,
                partnerId: row.sender_id,
                partnerName: senderLabel,
                content: row.content,
                timeLabel: new Date(row.sent_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                isRead: false,
              },
            ];
          });
          if (!(activeTab === "chat" && activeMentor?.mentorUserId === row.sender_id)) {
            setUnreadByMentor((prev) => ({
              ...prev,
              [row.sender_id]: (prev[row.sender_id] ?? 0) + 1,
            }));
          }
          setToast(`New message from ${senderLabel}`);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [previewMode, currentUserId, studentProfileId, mentorsList, activeMentor?.mentorUserId, activeTab]);

  useEffect(() => {
    if (previewMode || activeTab !== "chat" || !activeMentor?.mentorUserId) return;
    void fetch("/api/messages/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderUserId: activeMentor.mentorUserId }),
    }).catch(() => {});
  }, [previewMode, activeTab, activeMentor?.mentorUserId]);

  const activeTask = tasks.find((t) => t.status === "assigned");
  const calendarEvents: CalendarEventItem[] = useMemo(() => {
    const sessionEvents: CalendarEventItem[] = sessions
      .filter((s) => Boolean(s.scheduledIso))
      .map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        isoDate: s.scheduledIso!,
        kind: s.sessionType,
        timeLabel: s.scheduledLabel,
        mentorName: s.mentorName,
        meetingLink: s.meetingLink,
      }));
    const taskEvents: CalendarEventItem[] = tasks
      .filter((t) => t.status === "assigned" || t.status === "overdue")
      .map((t) => ({
        id: t.id,
        title: `Deadline: ${t.title}`,
        description: t.description,
        isoDate: t.deadlineIso,
        kind: "task",
        timeLabel: t.dueLabel,
      }));
    return [...sessionEvents, ...taskEvents];
  }, [sessions, tasks]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!selectedTask) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedTask(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedTask]);

  useEffect(() => {
    if (!activeTask) return;
    const targetMs = new Date(activeTask.deadlineIso).getTime();
    const update = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdownText("Deadline passed");
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      setCountdownText(
        days > 0 ? `${days}d ${hours}h ${mins}m left` : `${hours}h ${mins}m left`
      );
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [activeTask]);
  const reviewedTasks = tasks.filter((t) => t.status === "reviewed");
  const nextSession = sessions[0];

  const currentLevelIdx = Math.max(
    0,
    GROWTH_LEVELS.findIndex((g) => g.level === displayLevel)
  );
  const nextLevel = GROWTH_LEVELS[currentLevelIdx + 1] ?? GROWTH_LEVELS[GROWTH_LEVELS.length - 1];
  const progressPct = Math.min(
    100,
    Math.round((displayScore / Math.max(1, nextLevel.minPoints)) * 100)
  );

  const navItems: NavItem[] = [
    { id: "overview", label: "Home", icon: Home },
    {
      id: "tasks",
      label: "Tasks",
      icon: ClipboardList,
      badge: tasks.filter((t) => t.status === "assigned").length,
    },
    { id: "sessions", label: "Sessions", icon: Calendar },
    { id: "group", label: "My Group", mobileLabel: "Group", icon: Users },
    { id: "chat", label: "Chat", icon: MessageSquare, badge: totalUnreadChat },
    { id: "growth", label: "Growth", icon: Trophy },
    { id: "settings", label: "Account", icon: Settings },
  ];

  function openSubmissionModal(task: TaskItem) {
    setSelectedTask(task);
    setReflection("");
    setSelectedFile(null);
    setFileName(null);
    setFileError(null);
  }

  async function handleFileChange(file: File | null) {
    setFileError(null);
    if (!file) {
      setSelectedFile(null);
      setFileName(null);
      return;
    }
    try {
      const prepared = await prepareSubmissionFile(file);
      setSelectedFile(prepared);
      setFileName(prepared.name);
    } catch (err) {
      setSelectedFile(null);
      setFileName(null);
      setFileError(err instanceof Error ? err.message : "Invalid file.");
    }
  }

  async function handleTaskSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedTask || !reflection.trim()) return;

    setSubmittingTask(true);
    try {
      let attachmentPath: string | null = null;

      if (!previewMode) {
        if (selectedFile && currentUserId) {
          const supabase = createClient();
          const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
          const path = `${currentUserId}/${selectedTask.id}-${Date.now()}-${safeName}`;
          const { error: uploadError } = await supabase.storage
            .from("submissions")
            .upload(path, selectedFile, { upsert: true });

          if (uploadError) {
            setFileError(`Upload failed: ${uploadError.message}`);
            return;
          }
          attachmentPath = path;
        }

        const res = await fetch("/api/student/submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentTaskId: selectedTask.id,
            content: reflection.trim(),
            attachmentUrl: attachmentPath,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          setFileError(err.error ?? "Submission failed. Please try again.");
          return;
        }
      }

      setTasks((prev) =>
        prev.map((t) =>
          t.id === selectedTask.id
            ? {
                ...t,
                status: "submitted",
                dueLabel: "Submitted just now",
                submissionText: reflection.trim(),
                submissionFileName: fileName ?? undefined,
              }
            : t
        )
      );
      setSelectedTask(null);
      setReflection("");
      setSelectedFile(null);
      setFileName(null);
      setToast("Progress submitted! Your mentor will review within 8 hours.");
    } finally {
      setSubmittingTask(false);
    }
  }

  async function handleWeeklyCheckin(e: FormEvent) {
    e.preventDefault();
    setCheckinSaving(true);
    try {
      if (!previewMode) {
        if (!studentProfileId) {
          setToast("Student profile missing.");
          return;
        }
        const supabase = createClient();
        const { error } = await supabase.from("weekly_checkins").insert({
          student_id: studentProfileId,
          mood: checkinMood,
          hours_studied: Number(checkinHours) || 0,
          note: checkinNote.trim(),
        });
        if (error) {
          setToast(error.message);
          return;
        }
      }
      setCheckinDone(true);
      setCheckinNote("");
      setToast("Weekly check-in shared with your mentor!");
    } finally {
      setCheckinSaving(false);
    }
  }

  async function handleSendMessage(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    if (!activeMentor) {
      setToast("No mentor assigned yet.");
      return;
    }

    const text = draft.trim();
    if (!previewMode) {
      if (!currentUserId || !activeMentor.mentorUserId) {
        setToast("No mentor assigned yet.");
        return;
      }
      const supabase = createClient();
      const { error } = await supabase.from("messages").insert({
        sender_id: currentUserId,
        receiver_id: activeMentor.mentorUserId,
        content: text,
      });
      if (error) {
        setToast("Could not send message.");
        return;
      }
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        senderRole: "student",
        senderName: displayName,
        partnerId: activeMentor.mentorUserId,
        partnerName: activeMentor.fullName,
        content: text,
        timeLabel: "Just now",
      },
    ]);
    setDraft("");
  }

  const activeThread = activeMentor
    ? messages.filter((m) => m.partnerId === activeMentor.mentorUserId)
    : [];

  const filteredTasks =
    taskFilter === "all" ? tasks : tasks.filter((t) => t.status === taskFilter);

  async function handleRequestExtension(taskId: string) {
    if (!previewMode) {
      const res = await fetch("/api/student/extension", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentTaskId: taskId }),
      });
      if (!res.ok) {
        const err = await res.json();
        setToast(err.error ?? "Could not send extension request.");
        return;
      }
    }
    setExtensionRequestedIds((prev) => (prev.includes(taskId) ? prev : [...prev, taskId]));
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, extensionStatus: "pending" } : t))
    );
    setToast("Extension request sent to your mentor.");
  }

  return (
    <DashboardShell
      roleLabel="Student Portal"
      roleAccent="#F8DE22"
      title={`Good morning, ${displayName.split(" ")[0]}`}
      subtitle={`Class ${displayClass} • ${displayCity} • ${displayLevel}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab);
        if (tab === "chat" && activeMentor?.mentorUserId) {
          setUnreadByMentor((prev) => ({
            ...prev,
            [activeMentor.mentorUserId]: 0,
          }));
        }
      }}
      currentUserId={currentUserId}
      previewMode={previewMode}
    >
      {activeTab === "overview" && (
        <div className="space-y-4">
          {/* 1. Compact Progress Summary Card (Replaces 4 boxy cells + giant essay banner) */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  M1 • Communication &amp; Discipline
                </p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
                    {displayLevel}
                  </h2>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {displayScore} / {nextLevel.minPoints} pts
                  </span>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-orange-50 border border-orange-200 px-2.5 py-1 text-[11px] font-semibold text-orange-700 tabular-nums">
                <Flame className="h-3 w-3" />
                {displayStreak}d streak
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {reviewedTasks.length} completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-3.5 w-3.5 text-amber-500" />
                Next: {nextLevel.level} ({progressPct}%)
              </span>
            </div>
          </div>

          {/* 2. Up Next Action Row + Upcoming Call Tile */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Active Task — Tight Above-the-Fold Action Card */}
            <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Up Next
                </span>
                {activeTask && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 tabular-nums">
                    <Clock className="h-3 w-3" />
                    {countdownText}
                  </span>
                )}
              </div>

              {activeTask ? (
                <div className="p-4 flex items-center gap-3.5">
                  <div className="h-10 w-10 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center shrink-0">
                    <ClipboardList className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">
                      {activeTask.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {activeTask.category}
                      {activeTask.mentorNote ? " • Mentor note inside" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={
                        activeTask.extensionStatus === "pending" ||
                        extensionRequestedIds.includes(activeTask.id)
                      }
                      onClick={() => handleRequestExtension(activeTask.id)}
                      className="hidden sm:inline-flex rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition disabled:opacity-50 cursor-pointer"
                    >
                      {activeTask.extensionStatus === "pending" ||
                      extensionRequestedIds.includes(activeTask.id)
                        ? "Pending"
                        : "Extend"}
                    </button>
                    <button
                      type="button"
                      onClick={() => openSubmissionModal(activeTask)}
                      className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
                    >
                      Submit
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 text-xs text-slate-500 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  All caught up — no pending tasks right now.
                </div>
              )}
            </div>

            {/* Upcoming Session — Sleek 1-Row Calendar Tile */}
            <div className="lg:col-span-5 rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Next Call
                </span>
                {nextSession && (
                  <span className="text-[11px] font-medium text-slate-500 truncate">
                    {nextSession.scheduledLabel}
                  </span>
                )}
              </div>

              {nextSession ? (
                <div className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <Video className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">
                      {nextSession.title}
                    </h3>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {nextSession.mentorName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {nextSession.scheduledIso && (
                      <a
                        href={buildGoogleCalendarUrl({
                          id: nextSession.id,
                          title: nextSession.title,
                          description: nextSession.description,
                          startIso: nextSession.scheduledIso,
                          location: nextSession.meetingLink,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Add to Google Calendar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <Link
                      href={`/call/${nextSession.id}`}
                      className="inline-flex items-center rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                    >
                      Join
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-4 text-xs text-slate-500">
                  No upcoming calls scheduled yet.
                </div>
              )}
            </div>
          </div>

          {/* 3. My Mentors (Subject-wise Assigned Teachers) */}
          <section className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                My Mentors
              </h3>
              <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                {mentorsList.length} assigned
              </span>
            </div>
            {mentorsList.length === 0 ? (
              <p className="p-4 text-xs text-slate-500">
                Your subject mentors will appear here once assigned by OmegaX Admin.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {mentorsList.map((m) => {
                  const initials = m.fullName
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  const mUnread = unreadByMentor[m.mentorUserId] ?? 0;
                  return (
                    <div
                      key={m.mentorUserId}
                      className="px-4 py-3 flex items-center gap-3"
                    >
                      <div className="h-9 w-9 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {m.fullName}
                          </span>
                          {m.isPrimary && (
                            <span className="shrink-0 rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              Primary
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-indigo-600 font-medium truncate mt-0.5">
                          {m.subject}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMentorUserId(m.mentorUserId);
                          setUnreadByMentor((prev) => ({
                            ...prev,
                            [m.mentorUserId]: 0,
                          }));
                          setActiveTab("chat");
                        }}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-slate-500" />
                        Chat
                        {mUnread > 0 && (
                          <span className="h-4 min-w-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold px-1 inline-flex items-center justify-center">
                            {mUnread}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. Compact Weekly Check-In Strip */}
          <form
            onSubmit={handleWeeklyCheckin}
            className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Weekly Check-In
              </h3>
              {checkinDone ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Logged
                </span>
              ) : (
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 gap-0.5">
                  {(
                    [
                      { id: "confident", label: "Confident" },
                      { id: "okay", label: "Okay" },
                      { id: "stuck", label: "Stuck" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCheckinMood(item.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                        checkinMood === item.id
                          ? "bg-white text-slate-900 shadow-xs font-semibold"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                step="0.5"
                value={checkinHours}
                onChange={(e) => setCheckinHours(e.target.value)}
                aria-label="Hours studied"
                placeholder="Hrs"
                className="w-16 shrink-0 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 text-center tabular-nums focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={checkinNote}
                onChange={(e) => setCheckinNote(e.target.value)}
                placeholder="Quick win or blocker..."
                className="flex-1 min-w-0 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={checkinSaving}
                className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {checkinSaving ? "..." : "Log"}
              </button>
            </div>
          </form>

          {/* 4. Tight Activity Ledger (Recent Feedback) */}
          <section className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Recent Feedback
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab("tasks")}
                className="text-[11px] font-medium text-indigo-600 hover:underline cursor-pointer"
              >
                All tasks
              </button>
            </div>
            {reviewedTasks.length === 0 ? (
              <p className="p-4 text-xs text-slate-500">
                Completed tasks and mentor feedback will appear here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {reviewedTasks.map((task) => (
                  <div key={task.id} className="px-4 py-3 flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-slate-900 truncate">
                        {task.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {task.mentorFeedback}
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {task.reviewedAt}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="space-y-4">
          {/* Underline Filter Bar */}
          <div className="flex items-center gap-6 border-b border-slate-200 overflow-x-auto">
            {(["all", "assigned", "submitted", "reviewed"] as const).map((status) => {
              const count =
                status === "all"
                  ? tasks.length
                  : tasks.filter((t) => t.status === status).length;
              const isActive = taskFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setTaskFilter(status)}
                  className={`relative pb-2.5 text-[13px] capitalize whitespace-nowrap transition inline-flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? "text-slate-900 font-semibold"
                      : "text-slate-500 hover:text-slate-800 font-medium"
                  }`}
                >
                  <span>{status}</span>
                  <span
                    className={`text-[11px] tabular-nums rounded-full px-1.5 py-0.5 ${
                      isActive ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Crisp Task Ledger */}
          {filteredTasks.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white px-5 py-10 text-center text-[13px] text-slate-500 shadow-xs">
              No tasks in this category yet.
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs overflow-hidden">
              {filteredTasks.map((task) => {
                const meta = STATUS_META[task.status] ?? STATUS_META.assigned;
                return (
                  <article
                    key={task.id}
                    className="p-3.5 sm:px-5 sm:py-4 transition hover:bg-slate-50/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <h3 className="text-sm font-semibold text-slate-900 truncate">
                            {task.title}
                          </h3>
                          <span
                            className={`shrink-0 inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          <span className="font-medium text-slate-600">{task.category}</span>
                          {" • "}
                          {task.dueLabel}
                        </p>
                      </div>
                      {task.status === "assigned" && (
                        <button
                          type="button"
                          onClick={() => openSubmissionModal(task)}
                          className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
                        >
                          Submit
                        </button>
                      )}
                    </div>

                    {task.mentorFeedback && (
                      <div className="mt-2.5 border-l-2 border-emerald-500 pl-2.5 text-xs text-slate-600 line-clamp-2 bg-emerald-50/50 py-1.5 rounded-r">
                        <span className="font-semibold text-emerald-800">Mentor:</span>{" "}
                        {task.mentorFeedback}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "sessions" && (
        <div className="space-y-4">
          <div className="flex items-center gap-6 border-b border-slate-200">
            {(["calendar", "list"] as const).map((view) => {
              const isActive = sessionView === view;
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => setSessionView(view)}
                  className={`relative pb-2.5 text-[13px] whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? "text-slate-900 font-semibold"
                      : "text-slate-500 hover:text-slate-800 font-medium"
                  }`}
                >
                  {view === "calendar" ? "Calendar" : "List"}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {sessionView === "calendar" ? (
            <MentorshipCalendar
              events={calendarEvents}
              onEventToast={(msg) => setToast(msg)}
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs">
              {sessions.length === 0 ? (
                <div className="p-8 text-center text-[13px] text-slate-500">
                  No sessions scheduled yet.
                </div>
              ) : (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
                        <span className="uppercase tracking-wider font-semibold text-indigo-600">
                          {session.sessionType}
                        </span>
                        <span>•</span>
                        <span>{session.scheduledLabel}</span>
                      </div>
                      <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
                        {session.title}
                      </h3>
                      <p className="text-[13px] text-slate-600 mt-1">{session.description}</p>
                      <p className="text-xs text-slate-500 mt-1.5">Host: {session.mentorName}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Link
                        href={`/call/${session.id}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join Call
                      </Link>
                      {session.scheduledIso && (
                        <a
                          href={buildGoogleCalendarUrl({
                            id: session.id,
                            title: session.title,
                            description: session.description,
                            startIso: session.scheduledIso,
                            location: session.meetingLink,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-slate-500" />
                          Calendar
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "group" && (
        <CohortGroupPanel
          cohort={myCohort}
          currentUserId={currentUserId}
          currentUserName={displayName}
          currentUserRole="student"
          previewMode={previewMode}
          onToast={(msg) => setToast(msg)}
        />
      )}

      {activeTab === "chat" && (
        <div className="space-y-3">
          {mentorsList.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-0.5">
              {mentorsList.map((m) => {
                const isSelected = activeMentor?.mentorUserId === m.mentorUserId;
                const mUnread = unreadByMentor[m.mentorUserId] ?? 0;
                return (
                  <button
                    key={m.mentorUserId}
                    type="button"
                    onClick={() => {
                      setSelectedMentorUserId(m.mentorUserId);
                      setUnreadByMentor((prev) => ({
                        ...prev,
                        [m.mentorUserId]: 0,
                      }));
                    }}
                    className={`shrink-0 inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 border-slate-900 text-white font-semibold"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{m.fullName}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        isSelected
                          ? "bg-white/15 text-amber-200"
                          : "bg-indigo-50 text-indigo-700"
                      }`}
                    >
                      {m.subject}
                    </span>
                    {mUnread > 0 && (
                      <span className="h-4 min-w-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold px-1 inline-flex items-center justify-center">
                        {mUnread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col h-[calc(100dvh-16rem)] min-h-[360px] max-h-[580px] md:h-[520px] overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 truncate">
                  {activeMentor ? displayMentorName : "No Mentor Assigned"}
                </h3>
                <p className="text-[11px] text-slate-500 truncate">
                  {activeMentor
                    ? `${activeMentor.subject}${activeMentor.isPrimary ? " • Primary Mentor" : ""} • Private 1-on-1 chat`
                    : "Wait for OmegaX Admin to assign a teacher."}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-slate-50/50">
              {activeThread.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-10">
                  {activeMentor
                    ? `No messages with ${activeMentor.fullName} (${activeMentor.subject}) yet. Say hello!`
                    : "No mentor assigned yet."}
                </p>
              ) : (
                activeThread.map((msg) => {
                  const isMine = msg.senderRole === "student";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-xl px-3.5 py-2 text-[13px] leading-relaxed ${
                          isMine
                            ? "bg-slate-900 text-white"
                            : "bg-white border border-slate-200 text-slate-800"
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 inline-flex items-center gap-1">
                        {msg.timeLabel}
                        {isMine &&
                          (msg.isRead ? (
                            <CheckCheck className="h-3 w-3 text-indigo-600" />
                          ) : (
                            <Check className="h-3 w-3 text-slate-400" />
                          ))}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="px-3.5 pt-2.5 pb-1 border-t border-slate-100 flex gap-1.5 overflow-x-auto bg-white">
              {["Task done!", "Need 1 day extension", "Available at 6 PM", "Can we call today?"].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setDraft(chip)}
                  className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="p-3 sm:p-3.5 flex items-center gap-2.5 bg-white"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={!activeMentor}
                placeholder={
                  activeMentor
                    ? `Message ${activeMentor.fullName} (${activeMentor.subject})...`
                    : "No mentor assigned yet"
                }
                className="flex-1 rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!draft.trim() || !activeMentor}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white disabled:opacity-40 cursor-pointer shrink-0 hover:bg-slate-800"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === "growth" && (
        <div className="space-y-5">
          <div className="flex items-center gap-6 border-b border-slate-200">
            {(["progress", "resources"] as const).map((view) => {
              const isActive = growthView === view;
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => setGrowthView(view)}
                  className={`relative pb-2.5 text-[13px] whitespace-nowrap transition inline-flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? "text-slate-900 font-semibold"
                      : "text-slate-500 hover:text-slate-800 font-medium"
                  }`}
                >
                  <span>{view === "progress" ? "Progress & Badges" : "Resource Library"}</span>
                  {view === "resources" && (
                    <span className={`text-[11px] tabular-nums rounded-full px-1.5 py-0.5 ${isActive ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-500"}`}>
                      {resources.length}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {growthView === "resources" ? (
            <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs">
              {resources.length === 0 ? (
                <div className="p-8 text-center text-[13px] text-slate-500">
                  No resources shared by your mentor yet.
                </div>
              ) : (
                resources.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => setActiveResource(res)}
                    className="w-full text-left p-4 sm:p-5 hover:bg-slate-50/70 transition flex items-center justify-between gap-4 group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
                        <span className="uppercase tracking-wider font-semibold text-indigo-600">
                          {res.kind}
                        </span>
                        <span>•</span>
                        <span>{res.category}</span>
                      </div>
                      <h4 className="font-semibold text-slate-900 text-sm leading-snug flex items-center gap-2">
                        <BookOpen className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{res.title}</span>
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {res.description}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-900 shrink-0" />
                  </button>
                ))
              )}
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Progress to {nextLevel.level}
                    </p>
                    <h3 className="text-xl font-semibold text-slate-900 mt-1 tabular-nums tracking-tight">
                      {displayScore}{" "}
                      <span className="text-sm font-normal text-slate-500">
                        / {nextLevel.minPoints} pts
                      </span>
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-indigo-600 tabular-nums">
                    {progressPct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {GROWTH_LEVELS.map((item, idx) => {
                    const reached = idx <= currentLevelIdx;
                    return (
                      <div
                        key={item.level}
                        className={`rounded-lg border px-2.5 py-2.5 text-center ${
                          reached
                            ? "border-indigo-200 bg-indigo-50 text-indigo-900"
                            : "border-slate-200 bg-slate-50 text-slate-400"
                        }`}
                      >
                        <p className="text-[11px] font-semibold">{item.level}</p>
                        <p className="text-[10px] mt-0.5 tabular-nums opacity-75">
                          {item.minPoints}+ pts
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-500" />
                  Achievement Badges
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {achievements.map((badge) => (
                    <div
                      key={badge.id}
                      className={`rounded-xl border p-4 ${
                        badge.unlocked
                          ? "bg-white border-slate-200 shadow-xs"
                          : "bg-slate-50 border-slate-200/70 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            badge.unlocked ? "text-emerald-600" : "text-slate-400"
                          }`}
                        />
                        <h4 className="font-semibold text-slate-900 text-sm">{badge.title}</h4>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {badge.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {activeTab === "settings" && (
        <ChangePasswordCard
          previewMode={previewMode}
          onSuccess={(msg) => setToast(msg)}
        />
      )}

      {/* Task Submission Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-xs p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  Submit Task
                </p>
                <h3 className="text-lg font-semibold tracking-tight text-slate-900 mt-0.5">
                  {selectedTask.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                className="text-slate-400 hover:text-slate-900 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-[13px] text-slate-600 leading-relaxed">
              {selectedTask.description}
            </p>

            <form onSubmit={handleTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Your Reflection / Answer
                </label>
                <textarea
                  rows={5}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Share what you completed and what you learned..."
                  className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <label className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center cursor-pointer hover:border-indigo-400 transition">
                <Upload className="h-4 w-4 text-slate-500" />
                <span className="text-xs font-medium text-slate-700">
                  {fileName ? `Selected: ${fileName}` : "Attach proof (PDF or Image, max 5 MB)"}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>

              {fileError && (
                <p className="text-xs text-rose-600">{fileError}</p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedTask(null)}
                  className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!reflection.trim() || submittingTask}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  {submittingTask ? "Submitting..." : "Submit for Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ResourceViewerModal
        resource={activeResource}
        onClose={() => setActiveResource(null)}
      />
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </DashboardShell>
  );
}
