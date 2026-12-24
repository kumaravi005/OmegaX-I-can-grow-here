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
  ClipboardList,
  Clock,
  ExternalLink,
  Flame,
  Home,
  MessageSquare,
  Send,
  Settings,
  Trophy,
  Upload,
  Video,
  X,
} from "lucide-react";
import { DashboardShell, type NavItem } from "@/frontend/components/DashboardShell";
import { ChangePasswordCard } from "@/frontend/components/ChangePasswordCard";
import {
  MentorshipCalendar,
  type CalendarEventItem,
} from "@/frontend/components/MentorshipCalendar";
import { Toast } from "@/frontend/components/Toast";
import { buildGoogleCalendarUrl } from "@/backend/lib/calendar";
import { createClient } from "@/backend/supabase/client";
import { prepareSubmissionFile } from "@/frontend/lib/image-compress";
import {
  GROWTH_LEVELS,
  MOCK_ACHIEVEMENTS,
  MOCK_MESSAGES,
  MOCK_RESOURCES,
  MOCK_SESSIONS,
  MOCK_STUDENTS,
  MOCK_TASKS,
  type AchievementItem,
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
  previewMode?: boolean;
}

const STATUS_BADGE: Record<string, string> = {
  assigned: "bg-[#03AED2]/15 text-[#03AED2] border-[#03AED2]/30",
  submitted: "bg-[#F8DE22]/15 text-[#F8DE22] border-[#F8DE22]/30",
  reviewed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  overdue: "bg-[#D12052]/15 text-rose-300 border-[#D12052]/30",
};

export function StudentDashboardClient({
  currentUserId,
  studentProfileId,
  mentorUserId,
  mentorName,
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
  previewMode = false,
}: StudentDashboardClientProps) {
  const defaultStudent = MOCK_STUDENTS[0];
  const displayName = studentName || defaultStudent.fullName;
  const displayClass = classLevel ?? defaultStudent.classLevel;
  const displayCity = city || (previewMode ? defaultStudent.city : "India");
  const displayLevel = growthLevel || (previewMode ? defaultStudent.growthLevel : "Explorer");
  const displayScore = consistencyScore ?? (previewMode ? defaultStudent.consistencyScore : 0);
  const displayStreak = previewMode ? defaultStudent.streakDays : (streakDays ?? 0);
  const displayMentorName = mentorName || (previewMode ? "Aarav Sharma" : "Primary Mentor");

  const [activeTab, setActiveTab] = useState("overview");
  const [unreadChat, setUnreadChat] = useState(previewMode ? 0 : (unreadChatCount ?? 0));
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
  const [growthView, setGrowthView] = useState<"progress" | "resources">("progress");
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
      ? MOCK_MESSAGES.filter((m) => m.partnerId === "s-1")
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
            content: string;
            sent_at: string;
          };
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [
              ...prev,
              {
                id: row.id,
                senderRole: "mentor",
                senderName: displayMentorName,
                partnerId: studentProfileId ?? "s-1",
                partnerName: displayName,
                content: row.content,
                timeLabel: new Date(row.sent_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                isRead: false,
              },
            ];
          });
          setUnreadChat((prev) => (activeTab === "chat" ? 0 : prev + 1));
          setToast(`New message from ${displayMentorName}`);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [previewMode, currentUserId, studentProfileId, displayMentorName, displayName, activeTab]);

  useEffect(() => {
    if (previewMode || activeTab !== "chat" || !mentorUserId) return;
    void fetch("/api/messages/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderUserId: mentorUserId }),
    }).catch(() => {});
  }, [previewMode, activeTab, mentorUserId]);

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
    { id: "chat", label: "Chat", icon: MessageSquare, badge: unreadChat },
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

    const text = draft.trim();
    if (!previewMode) {
      if (!currentUserId || !mentorUserId) {
        setToast("No primary mentor assigned yet.");
        return;
      }
      const supabase = createClient();
      const { error } = await supabase.from("messages").insert({
        sender_id: currentUserId,
        receiver_id: mentorUserId,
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
        partnerId: "s-1",
        partnerName: displayName,
        content: text,
        timeLabel: "Just now",
      },
    ]);
    setDraft("");
  }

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
      roleAccent="#03AED2"
      title={`Good morning, ${displayName.split(" ")[0]}`}
      subtitle={`Class ${displayClass} • ${displayCity} • ${displayLevel}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab);
        if (tab === "chat") setUnreadChat(0);
      }}
      currentUserId={currentUserId}
      previewMode={previewMode}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Welcome Stats Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Growth Level
              </p>
              <p className="text-xl font-black text-[#F8DE22] mt-2 flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                {displayLevel}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Streak
              </p>
              <p className="text-xl font-black text-[#F45B26] mt-2 flex items-center gap-2">
                <Flame className="h-5 w-5" />
                {displayStreak} Days
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Consistency
              </p>
              <p className="text-xl font-black text-[#03AED2] mt-2">
                {displayScore} pts
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Completed
              </p>
              <p className="text-xl font-black text-emerald-300 mt-2">
                {reviewedTasks.length} Tasks
              </p>
            </div>
          </div>

          {/* Monthly Focus Card */}
          <div className="rounded-3xl border border-[#F8DE22]/25 bg-[linear-gradient(135deg,rgba(248,222,34,0.08)_0%,rgba(244,91,38,0.06)_100%)] p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F8DE22] mb-1">
              Monthly Focus
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Month 1: Communication Basics &amp; Daily Discipline
            </h2>
            <p className="text-sm text-zinc-300 mt-2 max-w-2xl">
              Build confidence speaking clearly, exploring modern careers, and keeping a simple 30-minute daily habit loop with your primary mentor.
            </p>
          </div>

          {/* Primary Active Task + Upcoming Session */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 glass-panel rounded-3xl p-6 flex flex-col justify-between border border-white/10">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#03AED2]">
                    Active Task
                  </span>
                  {activeTask && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F45B26]/35 bg-[#F45B26]/10 px-3 py-1 text-xs font-bold text-[#F45B26]">
                      <Clock className="h-3.5 w-3.5" />
                      {countdownText}
                    </span>
                  )}
                </div>

                {activeTask ? (
                  <>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                      {activeTask.title}
                    </h3>
                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                      {activeTask.description}
                    </p>
                    {activeTask.mentorNote && (
                      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-zinc-300">
                        <span className="font-bold text-[#F8DE22]">Mentor note: </span>
                        {activeTask.mentorNote}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-zinc-400 py-6">
                    You&apos;re all caught up! Wait for your mentor&apos;s next assignment or review your growth timeline below.
                  </p>
                )}
              </div>

              {activeTask && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openSubmissionModal(activeTask)}
                    className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-6 py-3 text-sm font-extrabold text-white transition hover:brightness-110 cursor-pointer"
                  >
                    Submit Progress
                  </button>
                  <button
                    type="button"
                    disabled={
                      activeTask.extensionStatus === "pending" ||
                      extensionRequestedIds.includes(activeTask.id)
                    }
                    onClick={() => handleRequestExtension(activeTask.id)}
                    className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-300 hover:bg-white/10 transition disabled:opacity-60 cursor-pointer"
                  >
                    {activeTask.extensionStatus === "pending" ||
                    extensionRequestedIds.includes(activeTask.id)
                      ? "Extension Pending"
                      : activeTask.extensionStatus === "approved"
                      ? "Extension Approved"
                      : activeTask.extensionStatus === "rejected"
                      ? "Extension Declined"
                      : "Request Extension"}
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between border border-white/10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#F8DE22] mb-3">
                  Upcoming Session
                </p>
                {nextSession ? (
                  <>
                    <h3 className="text-lg font-extrabold text-white">
                      {nextSession.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      {nextSession.scheduledLabel} • {nextSession.mentorName}
                    </p>
                    <p className="text-sm text-zinc-300 mt-3 leading-relaxed">
                      {nextSession.description}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-zinc-400 py-4">
                    No sessions scheduled yet. Your mentor will post the next call here.
                  </p>
                )}
              </div>
              {nextSession && (
                <div className="mt-6 flex flex-col gap-2.5">
                  <Link
                    href={`/call/${nextSession.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-3 text-sm font-bold text-white hover:brightness-110 transition"
                  >
                    <Video className="h-4 w-4" />
                    {nextSession.startsInMinutes <= 10
                      ? `Join Video Call (${Math.max(0, nextSession.startsInMinutes)}m)`
                      : "Open Video Call Room"}
                  </Link>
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
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-zinc-200 hover:bg-white/10 transition"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#F8DE22]" />
                      Add to Google Calendar
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Weekly Check-In Card */}
          <form
            onSubmit={handleWeeklyCheckin}
            className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#F45B26]">
                  Weekly Check-In
                </p>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  How is your week going?
                </h3>
              </div>
              {checkinDone && (
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[11px] font-bold text-emerald-300">
                  Logged ✓
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "confident", label: "Confident", color: "#03AED2" },
                  { id: "okay", label: "Doing Okay", color: "#F8DE22" },
                  { id: "stuck", label: "Feeling Stuck", color: "#D12052" },
                ] as const
              ).map((item) => {
                const selected = checkinMood === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCheckinMood(item.id)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                      selected
                        ? "text-zinc-950"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    }`}
                    style={
                      selected
                        ? { backgroundColor: item.color, borderColor: item.color }
                        : undefined
                    }
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-3">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  value={checkinHours}
                  onChange={(e) => setCheckinHours(e.target.value)}
                  placeholder="Hours"
                  aria-label="Hours studied this week"
                  className="w-full rounded-xl bg-zinc-950 border border-white/10 px-3.5 py-2.5 text-base sm:text-sm text-white"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">Hours studied</span>
              </div>
              <div className="sm:col-span-9 flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={checkinNote}
                  onChange={(e) => setCheckinNote(e.target.value)}
                  placeholder="Any win or blocker to share with your mentor?"
                  className="flex-1 rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 h-fit"
                />
                <button
                  type="submit"
                  disabled={checkinSaving}
                  className="h-fit shrink-0 rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer"
                >
                  {checkinSaving ? "Saving..." : "Log Check-In"}
                </button>
              </div>
            </div>
          </form>

          {/* Growth Timeline */}
          <section className="glass-panel rounded-3xl p-6 border border-white/10">
            <h3 className="text-lg font-extrabold text-white mb-5">
              Growth Timeline
            </h3>
            <div className="space-y-5 border-l border-white/10 pl-5 ml-2">
              {reviewedTasks.map((task) => (
                <div key={task.id} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-emerald-400 ring-4 ring-[#060608]" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-white text-sm sm:text-base">
                      {task.title}
                    </h4>
                    <span className="text-xs text-zinc-500">{task.reviewedAt}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    <strong className="text-emerald-300">Feedback:</strong>{" "}
                    {task.mentorFeedback}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {(["all", "assigned", "submitted", "reviewed"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setTaskFilter(status)}
                className={`rounded-full px-4 py-2 text-xs font-bold capitalize border transition cursor-pointer ${
                  taskFilter === status
                    ? "bg-[#03AED2] text-zinc-950 border-[#03AED2]"
                    : "bg-white/5 text-zinc-400 border-white/10 hover:text-white"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="glass-panel rounded-2xl p-6 flex flex-col justify-between border border-white/10"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      {task.category}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                        STATUS_BADGE[task.status]
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-white">{task.title}</h3>
                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                    {task.description}
                  </p>
                  {task.mentorFeedback && (
                    <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                      <strong>Mentor:</strong> {task.mentorFeedback}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-white/5">
                  <span className="text-xs text-zinc-500">{task.dueLabel}</span>
                  {task.status === "assigned" && (
                    <button
                      type="button"
                      onClick={() => openSubmissionModal(task)}
                      className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      Submit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "sessions" && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            {(["calendar", "list"] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setSessionView(view)}
                className={`rounded-full px-4 py-2 text-xs font-bold capitalize border transition cursor-pointer ${
                  sessionView === view
                    ? "bg-[#03AED2] text-zinc-950 border-[#03AED2]"
                    : "bg-white/5 text-zinc-400 border-white/10 hover:text-white"
                }`}
              >
                {view === "calendar" ? "Calendar View" : "List View"}
              </button>
            ))}
          </div>

          {sessionView === "calendar" ? (
            <MentorshipCalendar
              events={calendarEvents}
              onEventToast={(msg) => setToast(msg)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {sessions.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-sm text-zinc-400 md:col-span-2">
                  No sessions scheduled yet.
                </div>
              ) : (
                sessions.map((session) => (
                  <div key={session.id} className="glass-panel rounded-2xl p-6 border border-white/10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="rounded-full bg-[#F8DE22]/15 text-[#F8DE22] border border-[#F8DE22]/30 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                          {session.sessionType}
                        </span>
                        <span className="text-xs text-zinc-400">{session.scheduledLabel}</span>
                      </div>
                      <h3 className="text-lg font-extrabold text-white">{session.title}</h3>
                      <p className="text-sm text-zinc-400 mt-2">{session.description}</p>
                      <p className="text-xs text-zinc-500 mt-3">Host: {session.mentorName}</p>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Link
                        href={`/call/${session.id}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] py-2.5 px-4 text-xs font-bold text-white hover:brightness-110"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join Video Call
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
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-[#F8DE22]" />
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

      {activeTab === "chat" && (
        <div className="glass-panel rounded-3xl border border-white/10 flex flex-col h-[calc(100dvh-13.5rem)] min-h-[380px] max-h-[600px] md:h-[560px] overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-white">{displayMentorName}</h3>
              <p className="text-xs text-zinc-400">Primary Mentor • Text-only safe chat</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => {
              const isMine = msg.senderRole === "student";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      isMine
                        ? "bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] text-white"
                        : "bg-white/10 text-zinc-100"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-zinc-500 mt-1 inline-flex items-center gap-1">
                    {msg.timeLabel}
                    {isMine &&
                      (msg.isRead ? (
                        <CheckCheck className="h-3 w-3 text-[#03AED2]" />
                      ) : (
                        <Check className="h-3 w-3 text-zinc-500" />
                      ))}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="px-4 pt-2.5 pb-1 border-t border-white/5 flex gap-2 overflow-x-auto">
            {["Task done!", "Need 1 day extension", "Available at 6 PM", "Can we call today?"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setDraft(chip)}
                className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-zinc-300 hover:border-[#03AED2] hover:text-white cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSendMessage}
            className="p-3 sm:p-4 flex items-center gap-3"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message to your mentor..."
              className="flex-1 rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#03AED2]"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#03AED2] text-zinc-950 disabled:opacity-40 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {activeTab === "growth" && (
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            {(["progress", "resources"] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setGrowthView(view)}
                className={`rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer ${
                  growthView === view
                    ? "bg-[#F8DE22] text-zinc-950 border-[#F8DE22]"
                    : "bg-white/5 text-zinc-400 border-white/10 hover:text-white"
                }`}
              >
                {view === "progress" ? "Progress & Badges" : `Resource Library (${resources.length})`}
              </button>
            ))}
          </div>

          {growthView === "resources" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {resources.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-sm text-zinc-400 md:col-span-3">
                  No resources shared by your mentor yet.
                </div>
              ) : (
                resources.map((res) => (
                  <a
                    key={res.id}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-panel rounded-2xl p-5 border border-white/10 hover:border-[#03AED2]/50 transition flex flex-col justify-between gap-3 group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="rounded-full bg-[#03AED2]/15 border border-[#03AED2]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#03AED2]">
                          {res.kind}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 text-zinc-500 group-hover:text-[#03AED2]" />
                      </div>
                      <h4 className="font-bold text-white text-sm leading-snug flex items-start gap-2">
                        <BookOpen className="h-4 w-4 text-[#F8DE22] shrink-0 mt-0.5" />
                        <span>{res.title}</span>
                      </h4>
                      <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                        {res.description}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-500">
                      {res.category}
                    </span>
                  </a>
                ))
              )}
            </div>
          ) : (
            <>
          <div className="glass-panel rounded-3xl p-6 border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#F8DE22]">
                  Progress to {nextLevel.level}
                </p>
                <h3 className="text-2xl font-black text-white mt-1">
                  {displayScore} / {nextLevel.minPoints} pts
                </h3>
              </div>
              <span className="text-sm font-bold text-[#03AED2]">{progressPct}%</span>
            </div>
            <div className="h-3 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#F8DE22_0%,#F45B26_50%,#D12052_100%)] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {GROWTH_LEVELS.map((item, idx) => {
                const reached = idx <= currentLevelIdx;
                return (
                  <div
                    key={item.level}
                    className={`rounded-xl border p-3 text-center ${
                      reached
                        ? "border-[#F8DE22]/40 bg-[#F8DE22]/10 text-[#F8DE22]"
                        : "border-white/5 bg-white/[0.02] text-zinc-500"
                    }`}
                  >
                    <p className="text-xs font-bold">{item.level}</p>
                    <p className="text-[10px] mt-0.5 opacity-80">{item.minPoints}+ pts</p>
                  </div>
                );
              })}
            </div>
          </div>

          <section>
            <h3 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2">
              <Award className="h-5 w-5 text-[#F8DE22]" />
              Achievement Badges
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements.map((badge) => (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-5 ${
                    badge.unlocked
                      ? "glass-panel border-[#F8DE22]/30"
                      : "bg-white/[0.02] border-white/5 opacity-55"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${
                        badge.unlocked ? "text-[#F8DE22]" : "text-zinc-600"
                      }`}
                    />
                    <h4 className="font-bold text-white text-sm">{badge.title}</h4>
                  </div>
                  <p className="text-xs text-zinc-400 mt-2">{badge.description}</p>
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

      {/* Task Submission Modal (bottom-sheet on mobile) */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
          <div className="glass-panel bg-[#0d0d14] rounded-t-3xl sm:rounded-3xl border border-white/15 max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#F45B26]">
                  Submit Task
                </p>
                <h3 className="text-xl font-extrabold text-white mt-1">
                  {selectedTask.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              {selectedTask.description}
            </p>

            <form onSubmit={handleTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                  Your Reflection / Answer
                </label>
                <textarea
                  rows={5}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Share what you completed and what you learned..."
                  className="w-full rounded-xl bg-zinc-950 border border-white/10 px-4 py-3 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
                />
              </div>

              <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[0.02] px-4 py-5 text-center cursor-pointer hover:border-[#03AED2]/50 transition">
                <Upload className="h-5 w-5 text-[#03AED2]" />
                <span className="text-xs font-semibold text-zinc-300">
                  {fileName ? `Selected: ${fileName}` : "Attach proof (PDF/Image, max 5 MB)"}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>

              {fileError && (
                <p className="text-xs text-rose-300">{fileError}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTask(null)}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!reflection.trim() || submittingTask}
                  className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-6 py-2.5 text-sm font-extrabold text-white disabled:opacity-40 cursor-pointer"
                >
                  {submittingTask ? "Submitting..." : "Submit for Review"}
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
