"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CalendarPlus,
  Check,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Home,
  MessageSquare,
  Plus,
  Send,
  Settings,
  StickyNote,
  Users,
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
import { createClient } from "@/backend/supabase/client";
import {
  buildGoogleCalendarUrl,
  buildJitsiRoomUrl,
} from "@/backend/lib/calendar";
import {
  MOCK_MENTOR_NOTES,
  MOCK_MENTORS,
  MOCK_MESSAGES,
  MOCK_RESOURCES,
  MOCK_SESSIONS,
  MOCK_STUDENTS,
  MOCK_TASKS,
  MOCK_WEEKLY_CHECKINS,
  TASK_TEMPLATES,
  type ChatMessage,
  type MentorNoteItem,
  type ResourceItem,
  type SessionItem,
  type StudentSummary,
  type TaskItem,
  type WeeklyCheckinItem,
} from "@/frontend/lib/mock-data";

interface MentorDashboardClientProps {
  currentUserId?: string;
  mentorId?: string;
  mentorName?: string;
  initialStudents?: StudentSummary[];
  initialTasks?: TaskItem[];
  initialSessions?: SessionItem[];
  initialMessages?: ChatMessage[];
  initialNotes?: MentorNoteItem[];
  initialCheckins?: WeeklyCheckinItem[];
  initialResources?: ResourceItem[];
  initialAttendanceMap?: Record<string, boolean>;
  initialUnreadByStudent?: Record<string, number>;
  previewMode?: boolean;
}

export function MentorDashboardClient({
  currentUserId,
  mentorId,
  mentorName,
  initialStudents,
  initialTasks,
  initialSessions,
  initialMessages,
  initialNotes,
  initialCheckins,
  initialResources,
  initialAttendanceMap,
  initialUnreadByStudent,
  previewMode = false,
}: MentorDashboardClientProps) {
  const displayName = mentorName || (previewMode ? MOCK_MENTORS[0].fullName : "Mentor");
  const students: StudentSummary[] = useMemo(
    () =>
      previewMode
        ? MOCK_STUDENTS.filter((s) => s.assignedMentorId === "m-1")
        : (initialStudents ?? []),
    [previewMode, initialStudents]
  );

  const [activeTab, setActiveTab] = useState("queue");
  const [tasks, setTasks] = useState<TaskItem[]>(
    previewMode ? MOCK_TASKS : (initialTasks ?? [])
  );
  const [sessions, setSessions] = useState<SessionItem[]>(
    previewMode ? MOCK_SESSIONS : (initialSessions ?? [])
  );
  const [notes, setNotes] = useState<MentorNoteItem[]>(
    previewMode ? MOCK_MENTOR_NOTES : (initialNotes ?? [])
  );
  const checkins: WeeklyCheckinItem[] = previewMode
    ? MOCK_WEEKLY_CHECKINS
    : (initialCheckins ?? []);
  const [resources, setResources] = useState<ResourceItem[]>(
    previewMode ? MOCK_RESOURCES : (initialResources ?? [])
  );
  const [studentsSubView, setStudentsSubView] = useState<"roster" | "resources">("roster");
  const [noteStudent, setNoteStudent] = useState<StudentSummary | null>(null);
  const [newNoteText, setNewNoteText] = useState("");
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resKind, setResKind] = useState<ResourceItem["kind"]>("video");
  const [resCategory, setResCategory] = useState("Communication");
  const [resDesc, setResDesc] = useState("");
  const [attendanceMap, setAttendanceMap] = useState<Record<string, boolean>>(
    initialAttendanceMap ?? {}
  );
  const [unreadByStudent, setUnreadByStudent] = useState<Record<string, number>>(
    initialUnreadByStudent ?? {}
  );
  const [selectedInviteeIds, setSelectedInviteeIds] = useState<string[]>(
    students[0]?.id ? [students[0].id] : []
  );
  const [openingAttachment, setOpeningAttachment] = useState(false);

  // Review modal state
  const [reviewTask, setReviewTask] = useState<TaskItem | null>(null);
  const [feedback, setFeedback] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Assign task modal state
  const [assignStudent, setAssignStudent] = useState<StudentSummary | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskCategory, setTaskCategory] = useState("Communication");
  const [deadlineDays, setDeadlineDays] = useState("3");
  const [assignSubmitting, setAssignSubmitting] = useState(false);

  // Session form state
  const [sessionView, setSessionView] = useState<"calendar" | "list">("calendar");
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionType, setSessionType] = useState<"1on1" | "group">("1on1");
  const [useBuiltInCall, setUseBuiltInCall] = useState(true);
  const [sessionLink, setSessionLink] = useState("");
  const [sessionDateTime, setSessionDateTime] = useState("");
  const [overlapWarning, setOverlapWarning] = useState<string | null>(null);

  // Chat state
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id ?? "");
  const [messages, setMessages] = useState<ChatMessage[]>(
    previewMode ? MOCK_MESSAGES : (initialMessages ?? [])
  );
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (previewMode || !currentUserId) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`mentor-messages-${currentUserId}`)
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
          const sender = students.find((s) => s.userId === row.sender_id);
          if (!sender) return;
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [
              ...prev,
              {
                id: row.id,
                senderRole: "student",
                senderName: sender.fullName,
                partnerId: sender.id,
                partnerName: sender.fullName,
                content: row.content,
                timeLabel: new Date(row.sent_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                isRead: false,
              },
            ];
          });
          if (!(activeTab === "chat" && selectedStudentId === sender.id)) {
            setUnreadByStudent((prev) => ({
              ...prev,
              [sender.id]: (prev[sender.id] ?? 0) + 1,
            }));
          }
          setToast(`New message from ${sender.fullName}`);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [previewMode, currentUserId, students, activeTab, selectedStudentId]);

  useEffect(() => {
    if (previewMode || activeTab !== "chat" || !selectedStudentId) return;
    const target = students.find((s) => s.id === selectedStudentId);
    if (!target?.userId) return;
    void fetch("/api/messages/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderUserId: target.userId }),
    }).catch(() => {});
  }, [previewMode, activeTab, selectedStudentId, students]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!reviewTask && !assignStudent && !noteStudent) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setReviewTask(null);
        setAssignStudent(null);
        setNoteStudent(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [reviewTask, assignStudent, noteStudent]);

  const pendingReviews = tasks.filter((t) => t.status === "submitted");
  const pendingExtensions = tasks.filter((t) => t.extensionStatus === "pending");
  const totalUnreadChat = Object.values(unreadByStudent).reduce((a, b) => a + b, 0);

  const navItems: NavItem[] = [
    { id: "queue", label: "Queue", icon: Home, badge: pendingReviews.length + pendingExtensions.length },
    { id: "students", label: "Students", icon: Users },
    { id: "sessions", label: "Sessions", icon: Calendar },
    { id: "chat", label: "Chat", icon: MessageSquare, badge: totalUnreadChat },
    { id: "settings", label: "Account", icon: Settings },
  ];

  async function handleSaveMentorNote(e: FormEvent) {
    e.preventDefault();
    if (!noteStudent || !newNoteText.trim()) return;

    let createdId = `note-${Date.now()}`;
    if (!previewMode) {
      if (!mentorId) {
        setToast("Mentor profile missing.");
        return;
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from("mentor_notes")
        .insert({
          student_id: noteStudent.id,
          mentor_id: mentorId,
          note: newNoteText.trim(),
        })
        .select("id")
        .single();
      if (error || !data) {
        setToast(error?.message ?? "Failed to save note.");
        return;
      }
      createdId = data.id;
    }

    setNotes((prev) => [
      {
        id: createdId,
        studentId: noteStudent.id,
        note: newNoteText.trim(),
        createdLabel: "Just now",
      },
      ...prev,
    ]);
    setNewNoteText("");
    setToast("Private note saved.");
  }

  async function handleAddResource(e: FormEvent) {
    e.preventDefault();
    if (!resTitle.trim() || !resUrl.trim()) return;

    let createdId = `res-${Date.now()}`;
    if (!previewMode) {
      if (!mentorId) {
        setToast("Mentor profile missing.");
        return;
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from("resources")
        .insert({
          created_by_mentor: mentorId,
          title: resTitle.trim(),
          description: resDesc.trim(),
          url: resUrl.trim(),
          kind: resKind,
          category: resCategory,
        })
        .select("id")
        .single();
      if (error || !data) {
        setToast(error?.message ?? "Could not share resource.");
        return;
      }
      createdId = data.id;
    }

    setResources((prev) => [
      {
        id: createdId,
        title: resTitle.trim(),
        description: resDesc.trim(),
        url: resUrl.trim(),
        kind: resKind,
        category: resCategory,
      },
      ...prev,
    ]);
    setResTitle("");
    setResUrl("");
    setResDesc("");
    setToast("Resource shared with students.");
  }

  async function handleToggleAttendance(sessionId: string, studentId: string) {
    const key = `${sessionId}:${studentId}`;
    const nextVal = !attendanceMap[key];

    if (!previewMode) {
      const res = await fetch("/api/mentor/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, studentId, attended: nextVal }),
      });
      if (!res.ok) {
        setToast("Could not update attendance.");
        return;
      }
    }

    setAttendanceMap((prev) => ({ ...prev, [key]: nextVal }));
    setToast(nextVal ? "Marked Present." : "Marked Absent.");
  }

  async function handleReviewSubmit(e: FormEvent) {
    e.preventDefault();
    if (!reviewTask || !feedback.trim()) return;

    setReviewSubmitting(true);
    try {
      if (!previewMode) {
        const res = await fetch("/api/mentor/review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentTaskId: reviewTask.id,
            feedback: feedback.trim(),
          }),
        });
        if (!res.ok) {
          const err = await res.json();
          setToast(err.error ?? "Failed to save review.");
          return;
        }
      }

      setTasks((prev) =>
        prev.map((t) =>
          t.id === reviewTask.id
            ? {
                ...t,
                status: "reviewed",
                mentorFeedback: feedback.trim(),
                reviewedAt: "Just now",
                dueLabel: "Reviewed just now",
              }
            : t
        )
      );
      setReviewTask(null);
      setFeedback("");
      setToast("Submission marked as reviewed (+25 pts awarded).");
    } finally {
      setReviewSubmitting(false);
    }
  }

  async function handleAssignSubmit(e: FormEvent) {
    e.preventDefault();
    if (!assignStudent || !taskTitle.trim()) return;

    const deadlineDaysNum = Number(deadlineDays) || 3;
    let deadlineIso = new Date(
      Date.now() + deadlineDaysNum * 24 * 60 * 60 * 1000
    ).toISOString();
    let description =
      taskDesc.trim() || "Complete the assigned task and submit a short reflection.";

    setAssignSubmitting(true);
    try {
      let assignedId = `t-${Date.now()}`;

      if (!previewMode) {
        const res = await fetch("/api/mentor/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: assignStudent.id,
            title: taskTitle.trim(),
            description: taskDesc.trim() || undefined,
            category: taskCategory,
            deadlineDays: deadlineDaysNum,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setToast(data.error ?? "Could not assign task.");
          return;
        }
        assignedId = data.studentTaskId;
        deadlineIso = data.deadlineIso;
        description = data.description;
      }

      const newTask: TaskItem = {
        id: assignedId,
        title: taskTitle.trim(),
        description,
        category: taskCategory,
        taskType: "custom",
        status: "assigned",
        dueLabel: `Due in ${deadlineDays} days`,
        deadlineIso,
        studentId: assignStudent.id,
        studentName: assignStudent.fullName,
      };

      setTasks((prev) => [newTask, ...prev]);
      setAssignStudent(null);
      setTaskTitle("");
      setTaskDesc("");
      setToast(`Task assigned to ${assignStudent.fullName}.`);
    } finally {
      setAssignSubmitting(false);
    }
  }

  async function handleCreateSession(e: FormEvent) {
    e.preventDefault();
    setOverlapWarning(null);
    if (!sessionTitle.trim()) return;
    if (!useBuiltInCall && !sessionLink.trim()) return;

    const chosenDate = sessionDateTime ? new Date(sessionDateTime) : new Date(Date.now() + 24 * 60 * 60 * 1000);
    const scheduledAt = chosenDate.toISOString();
    const scheduledLabel = chosenDate.toLocaleString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

    // Overlap check: warn if another session is within +/- 45 minutes.
    const conflict = sessions.find((s) => {
      if (!s.scheduledIso) return false;
      const diffMins = Math.abs(new Date(s.scheduledIso).getTime() - chosenDate.getTime()) / (1000 * 60);
      return diffMins < 45;
    });
    if (conflict) {
      setOverlapWarning(`Schedule conflict: "${conflict.title}" is within 45 minutes of this slot.`);
      return;
    }

    let createdId = `ses-${Date.now()}`;
    let resolvedLink = useBuiltInCall ? buildJitsiRoomUrl(createdId) : sessionLink.trim();

    if (!previewMode) {
      const res = await fetch("/api/mentor/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: sessionTitle.trim(),
          description: "Scheduled mentorship session.",
          sessionType,
          scheduledAt,
          useBuiltInCall,
          meetingLink: useBuiltInCall ? null : sessionLink.trim(),
          studentIds:
            sessionType === "1on1"
              ? selectedInviteeIds.slice(0, 1)
              : selectedInviteeIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data.error ?? "Could not schedule session.");
        return;
      }
      createdId = data.session.id;
      resolvedLink = data.session.meetingLink;
    }

    setSessions((prev) => [
      {
        id: createdId,
        title: sessionTitle.trim(),
        description: "Scheduled mentorship session.",
        sessionType,
        mentorName: displayName,
        scheduledLabel,
        scheduledIso: scheduledAt,
        startsInMinutes: Math.round((chosenDate.getTime() - Date.now()) / (1000 * 60)),
        meetingLink: resolvedLink,
      },
      ...prev,
    ]);
    setSessionTitle("");
    setSessionLink("");
    setSessionDateTime("");
    setToast("Session scheduled & students notified.");
  }

  async function handleExtensionDecision(
    studentTaskId: string,
    decision: "approved" | "rejected"
  ) {
    if (!previewMode) {
      const res = await fetch("/api/mentor/extension", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentTaskId, decision, extendDays: 2 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data.error ?? "Could not update extension request.");
        return;
      }
      setTasks((prev) =>
        prev.map((t) =>
          t.id === studentTaskId
            ? {
                ...t,
                extensionStatus: decision,
                deadlineIso: data.deadline ?? t.deadlineIso,
                dueLabel:
                  decision === "approved"
                    ? `Due ${new Date(data.deadline).toLocaleDateString()}`
                    : t.dueLabel,
              }
            : t
        )
      );
    } else {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === studentTaskId ? { ...t, extensionStatus: decision } : t
        )
      );
    }
    setToast(decision === "approved" ? "Extension approved (+2 days)." : "Extension declined.");
  }

  async function handleOpenAttachment(studentTaskId: string) {
    if (previewMode) {
      setToast("Preview Mode: attachment preview requires live Supabase Storage.");
      return;
    }
    setOpeningAttachment(true);
    try {
      const res = await fetch(
        `/api/submissions/signed-url?studentTaskId=${encodeURIComponent(studentTaskId)}`
      );
      const data = await res.json();
      if (!res.ok || !data.url) {
        setToast(data.error ?? "Could not open attachment.");
        return;
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
    } finally {
      setOpeningAttachment(false);
    }
  }

  async function handleSendChat(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    const target = students.find((s) => s.id === selectedStudentId);
    if (!target) return;

    const text = draft.trim();
    if (!previewMode) {
      if (!currentUserId || !target.userId) {
        setToast("Cannot send message to this student.");
        return;
      }
      const supabase = createClient();
      const { error } = await supabase.from("messages").insert({
        sender_id: currentUserId,
        receiver_id: target.userId,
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
        senderRole: "mentor",
        senderName: displayName,
        partnerId: target.id,
        partnerName: target.fullName,
        content: text,
        timeLabel: "Just now",
      },
    ]);
    setDraft("");
  }

  const activeThread = messages.filter((m) => m.partnerId === selectedStudentId);
  const mentorCalendarEvents: CalendarEventItem[] = useMemo(
    () => [
      ...sessions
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
        })),
      ...tasks
        .filter((t) => t.status === "assigned")
        .map((t) => ({
          id: t.id,
          title: `Due (${t.studentName}): ${t.title}`,
          description: t.description,
          isoDate: t.deadlineIso,
          kind: "task" as const,
          timeLabel: t.dueLabel,
        })),
    ],
    [sessions, tasks]
  );

  return (
    <DashboardShell
      roleLabel="Mentor Portal"
      roleAccent="#F45B26"
      title={`Welcome, ${displayName.split(" ")[0]}`}
      subtitle="Review student submissions within the 8-hour SLA and guide your cohort."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab);
        if (tab === "chat" && selectedStudentId) {
          setUnreadByStudent((prev) => ({ ...prev, [selectedStudentId]: 0 }));
        }
      }}
      currentUserId={currentUserId}
      previewMode={previewMode}
    >
      {activeTab === "queue" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Total Students
              </p>
              <p className="text-3xl font-black text-white mt-2">{students.length}</p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Pending Reviews
              </p>
              <p className="text-3xl font-black text-[#F8DE22] mt-2">
                {pendingReviews.length}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Upcoming Sessions
              </p>
              <p className="text-3xl font-black text-[#03AED2] mt-2">
                {sessions.length}
              </p>
            </div>
          </div>

          <section className="space-y-4">
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-[#F45B26]" />
              Action Queue (8-Hour Review SLA)
            </h2>

            {pendingReviews.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center text-sm text-zinc-400">
                <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto mb-2" />
                All submissions reviewed! Great work staying within SLA.
              </div>
            ) : (
              <div className="space-y-4">
                {pendingReviews.map((task) => {
                  const urgent = (task.slaHoursRemaining ?? 8) <= 2.5;
                  return (
                    <div
                      key={task.id}
                      className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        urgent
                          ? "border-[#D12052]/50 bg-[#D12052]/10"
                          : "glass-panel border-white/10"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-white">{task.studentName}</span>
                          <span className="text-xs text-zinc-500">• {task.title}</span>
                          {urgent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#D12052] px-2.5 py-0.5 text-[10px] font-black text-white">
                              <AlertTriangle className="h-3 w-3" />
                              SLA: {task.slaHoursRemaining?.toFixed(1)}h left
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-zinc-300 line-clamp-2">
                          {task.submissionText}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setReviewTask(task);
                          setFeedback("");
                        }}
                        className="shrink-0 rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
                      >
                        Review Now
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Pending Extension Requests */}
          {pendingExtensions.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-extrabold text-[#F8DE22]">
                Deadline Extension Requests ({pendingExtensions.length})
              </h2>
              <div className="space-y-3">
                {pendingExtensions.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-2xl border border-[#F8DE22]/35 bg-[#F8DE22]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-white text-sm">
                        {task.studentName} — {task.title}
                      </p>
                      <p className="text-xs text-zinc-300 mt-0.5">
                        {task.extensionReason || "Requested extra time to complete."}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleExtensionDecision(task.id, "approved")}
                        className="rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                      >
                        Approve (+2d)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExtensionDecision(task.id, "rejected")}
                        className="rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10 cursor-pointer"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Student Weekly Check-Ins Feed */}
          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-white">
              Weekly Student Check-Ins
            </h2>
            {checkins.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-sm text-zinc-400">
                No check-ins logged yet this week.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {checkins.map((c) => {
                  const isStuck = c.mood === "stuck";
                  return (
                    <div
                      key={c.id}
                      className={`rounded-2xl border p-4 space-y-1.5 ${
                        isStuck
                          ? "border-[#D12052]/45 bg-[#D12052]/10"
                          : "glass-panel border-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white text-sm">
                          {c.studentName}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                            c.mood === "confident"
                              ? "bg-[#03AED2]/20 text-[#03AED2]"
                              : c.mood === "okay"
                              ? "bg-[#F8DE22]/20 text-[#F8DE22]"
                              : "bg-[#D12052] text-white"
                          }`}
                        >
                          {c.mood}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300">{c.note || "No note added."}</p>
                      <p className="text-[10px] text-zinc-500">
                        {c.hoursStudied} hrs studied • {c.createdLabel}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === "students" && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            {(["roster", "resources"] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setStudentsSubView(view)}
                className={`rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer ${
                  studentsSubView === view
                    ? "bg-[#F45B26] text-white border-[#F45B26]"
                    : "bg-white/5 text-zinc-400 border-white/10 hover:text-white"
                }`}
              >
                {view === "roster" ? `My Students (${students.length})` : `Resource Library (${resources.length})`}
              </button>
            ))}
          </div>

          {studentsSubView === "resources" ? (
            <div className="space-y-5">
              <form
                onSubmit={handleAddResource}
                className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4"
              >
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#F8DE22]" />
                  Share Resource With Students
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Title (e.g. Career Roadmap 2027)"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    className="rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600"
                  />
                  <input
                    type="url"
                    required
                    placeholder="https://youtube.com/... or article link"
                    value={resUrl}
                    onChange={(e) => setResUrl(e.target.value)}
                    className="rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600"
                  />
                  <select
                    value={resKind}
                    onChange={(e) => setResKind(e.target.value as ResourceItem["kind"])}
                    className="rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white"
                  >
                    <option value="video">Video</option>
                    <option value="roadmap">Roadmap</option>
                    <option value="article">Article</option>
                    <option value="pdf">PDF</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Category (e.g. Communication)"
                    value={resCategory}
                    onChange={(e) => setResCategory(e.target.value)}
                    className="rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Short description..."
                    value={resDesc}
                    onChange={(e) => setResDesc(e.target.value)}
                    className="sm:col-span-2 rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
                >
                  Share Resource
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {resources.map((res) => (
                  <a
                    key={res.id}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-panel rounded-2xl p-5 border border-white/10 hover:border-[#F8DE22]/40 transition space-y-2"
                  >
                    <span className="inline-block rounded-full bg-[#03AED2]/15 text-[#03AED2] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      {res.kind}
                    </span>
                    <h4 className="font-bold text-white text-sm">{res.title}</h4>
                    <p className="text-xs text-zinc-400">{res.description}</p>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {students.map((student) => {
                const noteCount = notes.filter((n) => n.studentId === student.id).length;
                return (
                  <div
                    key={student.id}
                    className="glass-panel rounded-2xl p-6 border border-white/10 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-extrabold text-white">
                            {student.fullName}
                          </h3>
                          <p className="text-xs text-zinc-400">
                            Class {student.classLevel} • {student.city}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#F8DE22]/15 border border-[#F8DE22]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#F8DE22]">
                          {student.growthLevel}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
                          <p className="text-zinc-500">Consistency</p>
                          <p className="font-black text-[#03AED2] text-base mt-0.5">
                            {student.consistencyScore}
                          </p>
                        </div>
                        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
                          <p className="text-zinc-500">Last Active</p>
                          <p className="font-bold text-zinc-200 mt-1">
                            {student.lastActive}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAssignStudent(student);
                          setTaskTitle("");
                          setTaskDesc("");
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 py-2.5 text-xs font-bold text-white transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#F45B26]" />
                        Assign Task
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNoteStudent(student);
                          setNewNoteText("");
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#F8DE22]/30 bg-[#F8DE22]/10 px-3 py-2.5 text-xs font-bold text-[#F8DE22] hover:bg-[#F8DE22]/20 transition cursor-pointer"
                      >
                        <StickyNote className="h-3.5 w-3.5" />
                        Notes{noteCount > 0 ? ` (${noteCount})` : ""}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === "sessions" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateSession}
            className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-white">
                Schedule New Session
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useBuiltInCall}
                  onChange={(e) => setUseBuiltInCall(e.target.checked)}
                  className="accent-[#F45B26]"
                />
                Use built-in OmegaX Video Call (Free)
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Session title"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                className="rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
              />
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as "1on1" | "group")}
                className="rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-[#F45B26]"
              >
                <option value="1on1">1-on-1 Session</option>
                <option value="group">Group Workshop</option>
              </select>
              <input
                type="datetime-local"
                required
                value={sessionDateTime}
                onChange={(e) => {
                  setSessionDateTime(e.target.value);
                  setOverlapWarning(null);
                }}
                className="rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white focus:outline-none focus:border-[#F45B26]"
              />
              {!useBuiltInCall ? (
                <input
                  type="url"
                  required
                  placeholder="Custom meeting link (Google Meet / Zoom)"
                  value={sessionLink}
                  onChange={(e) => setSessionLink(e.target.value)}
                  className="rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
                />
              ) : (
                <div className="rounded-xl border border-[#03AED2]/25 bg-[#03AED2]/10 px-4 py-2.5 text-xs text-[#03AED2] flex items-center gap-2">
                  <Video className="h-4 w-4 shrink-0" />
                  Auto-creates a free private video room inside OmegaX.
                </div>
              )}
            </div>
            {overlapWarning && (
              <p className="rounded-xl border border-[#D12052]/40 bg-[#D12052]/10 px-4 py-2.5 text-xs text-rose-200">
                {overlapWarning}
              </p>
            )}
            {students.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Invite Students {sessionType === "1on1" ? "(pick 1)" : "(select all that apply)"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {students.map((st) => {
                    const checked = selectedInviteeIds.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          if (sessionType === "1on1") {
                            setSelectedInviteeIds([st.id]);
                          } else {
                            setSelectedInviteeIds((prev) =>
                              prev.includes(st.id)
                                ? prev.filter((id) => id !== st.id)
                                : [...prev, st.id]
                            );
                          }
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          checked
                            ? "bg-[#F45B26] border-[#F45B26] text-white"
                            : "bg-white/5 border-white/10 text-zinc-300 hover:text-white"
                        }`}
                      >
                        {st.fullName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <button
              type="submit"
              className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-6 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Create Session
            </button>
          </form>

          <div className="flex items-center gap-2">
            {(["calendar", "list"] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setSessionView(view)}
                className={`rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer ${
                  sessionView === view
                    ? "bg-[#F45B26] text-white border-[#F45B26]"
                    : "bg-white/5 text-zinc-400 border-white/10 hover:text-white"
                }`}
              >
                {view === "calendar" ? "Calendar View" : "List View"}
              </button>
            ))}
          </div>

          {sessionView === "calendar" ? (
            <MentorshipCalendar
              events={mentorCalendarEvents}
              onEventToast={(msg) => setToast(msg)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sessions.map((session) => (
                <div key={session.id} className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase text-[#F8DE22]">
                      {session.sessionType}
                    </span>
                    <span className="text-xs text-zinc-400">{session.scheduledLabel}</span>
                  </div>
                  <h3 className="font-extrabold text-white">{session.title}</h3>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/call/${session.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Start Call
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
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 text-[#F8DE22]" />
                        Google Calendar
                      </a>
                    )}
                  </div>
                  {students.length > 0 && (
                    <div className="pt-3 border-t border-white/5 flex flex-wrap gap-1.5">
                      {students.map((st) => {
                        const attended = Boolean(attendanceMap[`${session.id}:${st.id}`]);
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleToggleAttendance(session.id, st.id)}
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold border transition cursor-pointer ${
                              attended
                                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                                : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                            }`}
                          >
                            {attended ? "✓ " : ""}
                            {st.fullName.split(" ")[0]}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "chat" && (
        <div className="flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-4 h-[calc(100dvh-13.5rem)] min-h-[420px] max-h-[640px] md:h-[560px]">
          {/* Mobile horizontal student selector */}
          <div className="flex md:hidden gap-2 overflow-x-auto pb-1 shrink-0">
            {students.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => {
                  setSelectedStudentId(student.id);
                  setUnreadByStudent((prev) => ({ ...prev, [student.id]: 0 }));
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                  selectedStudentId === student.id
                    ? "bg-[#F45B26] text-white border-[#F45B26]"
                    : "bg-white/5 text-zinc-300 border-white/10"
                }`}
              >
                {student.fullName}
                {(unreadByStudent[student.id] ?? 0) > 0 && (
                  <span className="h-4 min-w-4 rounded-full bg-[#F8DE22] text-zinc-950 text-[10px] font-black px-1 inline-flex items-center justify-center">
                    {unreadByStudent[student.id]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Desktop vertical student list */}
          <div className="hidden md:block md:col-span-4 glass-panel rounded-2xl p-3 space-y-1.5 overflow-y-auto border border-white/10">
            {students.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => {
                  setSelectedStudentId(student.id);
                  setUnreadByStudent((prev) => ({ ...prev, [student.id]: 0 }));
                }}
                className={`w-full text-left rounded-xl px-4 py-3 transition cursor-pointer flex items-center justify-between gap-2 ${
                  selectedStudentId === student.id
                    ? "bg-white/10 border border-white/15"
                    : "hover:bg-white/5 border border-transparent"
                }`}
              >
                <div>
                  <p className="font-bold text-sm text-white">{student.fullName}</p>
                  <p className="text-xs text-zinc-500">
                    Class {student.classLevel} • {student.lastActive}
                  </p>
                </div>
                {(unreadByStudent[student.id] ?? 0) > 0 && (
                  <span className="h-5 min-w-5 rounded-full bg-[#F45B26] text-white text-[10px] font-black px-1.5 inline-flex items-center justify-center">
                    {unreadByStudent[student.id]}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 md:col-span-8 glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activeThread.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-10">
                  No messages yet. Say hello to start the conversation!
                </p>
              ) : (
                activeThread.map((msg) => {
                  const isMine = msg.senderRole === "mentor";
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
                })
              )}
            </div>

            <div className="px-4 pt-2.5 pb-1 border-t border-white/5 flex gap-2 overflow-x-auto">
              {["Great work!", "Let's meet today at 6 PM", "Please share your draft", "Reviewed your task!"].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setDraft(chip)}
                  className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-zinc-300 hover:border-[#F45B26] hover:text-white cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSendChat}
              className="p-3 sm:p-4 flex items-center gap-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-xl bg-zinc-950/90 border border-white/10 px-4 py-3 sm:py-2.5 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F45B26] text-white disabled:opacity-40 cursor-pointer"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <ChangePasswordCard
          previewMode={previewMode}
          onSuccess={(msg) => setToast(msg)}
        />
      )}

      {/* Review Submission Modal (bottom-sheet on mobile) */}
      {reviewTask && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
          <div className="glass-panel bg-[#0d0d14] rounded-t-3xl sm:rounded-3xl border border-white/15 max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase text-[#F8DE22]">
                  Review Submission
                </p>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  {reviewTask.studentName} — {reviewTask.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewTask(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4 text-sm text-zinc-200 space-y-3">
              <p>{reviewTask.submissionText}</p>
              {(reviewTask.hasAttachment || reviewTask.submissionFileName) && (
                <button
                  type="button"
                  disabled={openingAttachment}
                  onClick={() => handleOpenAttachment(reviewTask.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#03AED2]/40 bg-[#03AED2]/10 px-3 py-1.5 text-xs font-bold text-[#03AED2] hover:bg-[#03AED2]/20 transition cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {openingAttachment
                    ? "Opening attachment..."
                    : "View Uploaded Attachment"}
                </button>
              )}
            </div>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <textarea
                rows={4}
                required
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Write constructive feedback and next step..."
                className="w-full rounded-xl bg-zinc-950 border border-white/10 px-4 py-3 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F45B26]"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReviewTask(null)}
                  className="px-4 py-2 text-sm text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!feedback.trim() || reviewSubmitting}
                  className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40 cursor-pointer"
                >
                  {reviewSubmitting ? "Saving..." : "Mark Reviewed"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Task Modal (bottom-sheet on mobile) */}
      {assignStudent && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
          <div className="glass-panel bg-[#0d0d14] rounded-t-3xl sm:rounded-3xl border border-white/15 max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase text-[#03AED2]">
                  Assign Task
                </p>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  {assignStudent.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAssignStudent(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase text-zinc-500">
                Quick Templates
              </p>
              <div className="flex flex-wrap gap-2">
                {TASK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.title}
                    type="button"
                    onClick={() => {
                      setTaskTitle(tpl.title);
                      setTaskCategory(tpl.category);
                      setTaskDesc(tpl.description);
                    }}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 hover:border-[#03AED2] cursor-pointer"
                  >
                    {tpl.title}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Task title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#03AED2]"
              />
              <textarea
                rows={3}
                placeholder="Instructions for student..."
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                className="w-full rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#03AED2]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value)}
                  className="rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#03AED2]"
                />
                <select
                  value={deadlineDays}
                  onChange={(e) => setDeadlineDays(e.target.value)}
                  className="rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#03AED2]"
                >
                  <option value="2">Due in 2 days</option>
                  <option value="3">Due in 3 days</option>
                  <option value="5">Due in 5 days</option>
                  <option value="7">Due in 7 days</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignStudent(null)}
                  className="px-4 py-2 text-sm text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignSubmitting}
                  className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer"
                >
                  {assignSubmitting ? "Assigning..." : "Assign Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Private Mentor Notes Modal */}
      {noteStudent && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
          <div className="glass-panel bg-[#0d0d14] rounded-t-3xl sm:rounded-3xl border border-white/15 max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase text-[#F8DE22]">
                  Private Mentor Notes
                </p>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  {noteStudent.fullName}
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Visible only to Mentor &amp; Core Admin — never shown to the student.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNoteStudent(null)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMentorNote} className="space-y-3">
              <textarea
                rows={3}
                required
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Write observation, parent call note, or next coaching focus..."
                className="w-full rounded-xl bg-zinc-950 border border-white/10 px-4 py-3 text-base sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#F8DE22]"
              />
              <button
                type="submit"
                disabled={!newNoteText.trim()}
                className="rounded-xl bg-[linear-gradient(135deg,#F45B26_0%,#D12052_100%)] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40 cursor-pointer"
              >
                Save Private Note
              </button>
            </form>

            <div className="space-y-2.5 pt-2 border-t border-white/10">
              {notes.filter((n) => n.studentId === noteStudent.id).length === 0 ? (
                <p className="text-xs text-zinc-500">No notes yet for this student.</p>
              ) : (
                notes
                  .filter((n) => n.studentId === noteStudent.id)
                  .map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-xs"
                    >
                      <p className="text-zinc-200 leading-relaxed">{n.note}</p>
                      <p className="text-[10px] text-zinc-500 mt-1">{n.createdLabel}</p>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </DashboardShell>
  );
}
