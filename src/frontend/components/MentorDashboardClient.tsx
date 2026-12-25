"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  CalendarPlus,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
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
  CohortGroupPanel,
  type CohortGroupData,
} from "@/frontend/components/CohortGroupPanel";
import {
  MentorshipCalendar,
  type CalendarEventItem,
} from "@/frontend/components/MentorshipCalendar";
import { ResourceViewerModal } from "@/frontend/components/ResourceViewerModal";
import { Toast } from "@/frontend/components/Toast";
import { createClient } from "@/backend/supabase/client";
import {
  buildGoogleCalendarUrl,
  buildJitsiRoomUrl,
} from "@/backend/lib/calendar";
import {
  CAREER_TRACKS,
  getTrackMeta,
  type CareerTrack,
} from "@/backend/lib/tracks";
import {
  MOCK_COHORTS,
  MOCK_MENTOR_NOTES,
  MOCK_MENTOR_MESSAGES,
  MOCK_MENTORS,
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
  initialCohorts?: CohortGroupData[];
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
  initialCohorts,
  previewMode = false,
}: MentorDashboardClientProps) {
  const displayName = mentorName || (previewMode ? MOCK_MENTORS[0].fullName : "Mentor");
  const initialStudentList = useMemo(
    () =>
      previewMode
        ? MOCK_STUDENTS.filter((s) => s.assignedMentorId === "m-1")
        : (initialStudents ?? []),
    [previewMode, initialStudents]
  );
  const [students, setStudents] = useState<StudentSummary[]>(initialStudentList);
  const cohorts: CohortGroupData[] = previewMode
    ? MOCK_COHORTS
    : (initialCohorts ?? []);
  const [selectedCohortId, setSelectedCohortId] = useState(
    (previewMode ? MOCK_COHORTS : (initialCohorts ?? []))[0]?.id ?? ""
  );
  const [trackFilter, setTrackFilter] = useState<string>("all");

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
  const [studentsSubView, setStudentsSubView] = useState<
    "roster" | "groups" | "resources"
  >("roster");
  const [noteStudent, setNoteStudent] = useState<StudentSummary | null>(null);
  const [newNoteText, setNewNoteText] = useState("");
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resKind, setResKind] = useState<ResourceItem["kind"]>("video");
  const [resCategory, setResCategory] = useState("Communication");
  const [resDesc, setResDesc] = useState("");
  const [activeResource, setActiveResource] = useState<ResourceItem | null>(null);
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
    previewMode ? MOCK_MENTOR_MESSAGES : (initialMessages ?? [])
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

  async function handleChangeStudentTrack(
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
    setToast(`Moved student to ${getTrackMeta(careerTrack).shortLabel} track.`);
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
      roleAccent="#F8DE22"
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
        <div className="space-y-5">
          {/* Clean, Uniform 3-Column KPI Strip */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs grid grid-cols-3 divide-x divide-slate-200 overflow-hidden">
            <div className="px-3.5 py-3.5 sm:px-5 sm:py-4">
              <p className="text-[11px] font-medium text-slate-500 truncate">Students</p>
              <p className="text-xl sm:text-2xl font-semibold text-slate-900 mt-1 tabular-nums tracking-tight">
                {students.length}
              </p>
            </div>
            <div className="px-3.5 py-3.5 sm:px-5 sm:py-4">
              <p className="text-[11px] font-medium text-slate-500 truncate">Pending</p>
              <p className="text-xl sm:text-2xl font-semibold text-indigo-600 mt-1 tabular-nums tracking-tight">
                {pendingReviews.length}
              </p>
            </div>
            <div className="px-3.5 py-3.5 sm:px-5 sm:py-4">
              <p className="text-[11px] font-medium text-slate-500 truncate">Sessions</p>
              <p className="text-xl sm:text-2xl font-semibold text-slate-900 mt-1 tabular-nums tracking-tight">
                {sessions.length}
              </p>
            </div>
          </div>

          {/* Action Queue — Structured App Rows (No Full-Width Bars / Essays) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 flex items-center gap-1.5">
                <ClipboardCheck className="h-3.5 w-3.5 text-slate-400" />
                Action Queue
              </h2>
              <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                8h SLA • {pendingReviews.length} pending
              </span>
            </div>

            {pendingReviews.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white px-5 py-8 text-center text-sm text-slate-500 shadow-xs">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 mx-auto mb-2" />
                All submissions reviewed.
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs overflow-hidden">
                {pendingReviews.map((task) => {
                  const urgent = (task.slaHoursRemaining ?? 8) <= 2.5;
                  const initials = task.studentName
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 sm:px-5 sm:py-4 flex items-center gap-3 sm:gap-4 transition hover:bg-slate-50/70 ${
                        urgent ? "border-l-[3px] border-l-rose-500" : ""
                      }`}
                    >
                      {/* Initials Avatar */}
                      <div
                        className={`h-9 w-9 rounded-full shrink-0 flex items-center justify-center text-xs font-semibold ${
                          urgent
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {initials}
                      </div>

                      {/* Structured 2-Line Body */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {task.studentName}
                          </span>
                          {urgent && (
                            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 tabular-nums">
                              {task.slaHoursRemaining?.toFixed(1)}h left
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          <span className="font-medium text-slate-700">{task.title}</span>
                          {task.submissionText ? ` — ${task.submissionText}` : ""}
                        </p>
                      </div>

                      {/* Compact Right-Aligned Action */}
                      <button
                        type="button"
                        onClick={() => {
                          setReviewTask(task);
                          setFeedback("");
                        }}
                        className="shrink-0 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
                      >
                        Review
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Pending Extension Requests */}
          {pendingExtensions.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 px-0.5">
                Extension Requests ({pendingExtensions.length})
              </h2>
              <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs overflow-hidden">
                {pendingExtensions.map((task) => (
                  <div
                    key={task.id}
                    className="border-l-[3px] border-l-amber-500 p-3.5 sm:px-5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 text-sm truncate">
                        {task.studentName}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {task.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleExtensionDecision(task.id, "approved")}
                        className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        +2d
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExtensionDecision(task.id, "rejected")}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Student Weekly Check-Ins — Compact Scannable List */}
          <section className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 px-0.5">
              Weekly Check-Ins
            </h2>
            {checkins.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5 text-center text-xs text-slate-500 shadow-xs">
                No check-ins logged yet this week.
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs overflow-hidden">
                {checkins.map((c) => {
                  const moodBadge =
                    c.mood === "confident"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : c.mood === "okay"
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-rose-50 text-rose-700 border-rose-200";
                  const initials = c.studentName
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={c.id}
                      className={`p-3.5 sm:px-5 flex items-center gap-3 ${
                        c.mood === "stuck" ? "border-l-[3px] border-l-rose-500" : ""
                      }`}
                    >
                      <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-[11px] font-semibold text-slate-700">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 text-sm truncate">
                            {c.studentName}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                            {c.hoursStudied}h
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {c.note || "No note added."}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${moodBadge}`}
                      >
                        {c.mood}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === "students" && (
        <div className="space-y-4">
          <div className="flex items-center gap-6 border-b border-slate-200 overflow-x-auto">
            {(["roster", "groups", "resources"] as const).map((view) => {
              const isActive = studentsSubView === view;
              const label =
                view === "roster"
                  ? "My Students"
                  : view === "groups"
                  ? "Cohort Groups"
                  : "Resource Library";
              const count =
                view === "roster"
                  ? students.length
                  : view === "groups"
                  ? cohorts.length
                  : resources.length;
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => setStudentsSubView(view)}
                  className={`relative pb-2.5 text-[13px] whitespace-nowrap transition inline-flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? "text-slate-900 font-semibold"
                      : "text-slate-500 hover:text-slate-800 font-medium"
                  }`}
                >
                  <span>{label}</span>
                  <span className={`text-[11px] tabular-nums rounded-full px-1.5 py-0.5 ${isActive ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-500"}`}>
                    {count}
                  </span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {studentsSubView === "groups" ? (
            <div className="space-y-4">
              {cohorts.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {cohorts.map((coh) => (
                    <button
                      key={coh.id}
                      type="button"
                      onClick={() => setSelectedCohortId(coh.id)}
                      className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        selectedCohortId === coh.id
                          ? "bg-slate-900 border-slate-900 text-white"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {coh.name} ({coh.members.length})
                    </button>
                  ))}
                </div>
              )}
              <CohortGroupPanel
                key={selectedCohortId || cohorts[0]?.id || "none"}
                cohort={cohorts.find((c) => c.id === selectedCohortId) ?? cohorts[0] ?? null}
                currentUserId={currentUserId}
                currentUserName={displayName}
                currentUserRole="mentor"
                previewMode={previewMode}
                onToast={(msg) => setToast(msg)}
              />
            </div>
          ) : studentsSubView === "resources" ? (
            <div className="space-y-4">
              <form
                onSubmit={handleAddResource}
                className="rounded-xl bg-white border border-slate-200 shadow-xs p-5 space-y-4"
              >
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-indigo-600" />
                  Share Resource With Students
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Title (e.g. Career Roadmap 2027)"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  />
                  <input
                    type="url"
                    required
                    placeholder="https://youtube.com/... or article link"
                    value={resUrl}
                    onChange={(e) => setResUrl(e.target.value)}
                    className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  />
                  <select
                    value={resKind}
                    onChange={(e) => setResKind(e.target.value as ResourceItem["kind"])}
                    className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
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
                    className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  />
                  <input
                    type="text"
                    placeholder="Short description..."
                    value={resDesc}
                    onChange={(e) => setResDesc(e.target.value)}
                    className="sm:col-span-2 rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Share Resource
                </button>
              </form>

              <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs">
                {resources.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => setActiveResource(res)}
                    className="w-full text-left p-4 sm:p-5 hover:bg-slate-50/70 transition flex items-center justify-between gap-4 group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                        {res.kind}
                      </span>
                      <h4 className="font-semibold text-slate-900 text-sm mt-0.5 truncate">{res.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{res.description}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-900 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setTrackFilter("all")}
                  className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    trackFilter === "all"
                      ? "bg-slate-900 border-slate-900 text-white"
                      : "bg-white border-slate-200 text-slate-600"
                  }`}
                >
                  All Tracks
                </button>
                {CAREER_TRACKS.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => setTrackFilter(tr.id)}
                    className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      trackFilter === tr.id
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    {tr.shortLabel}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students
                .filter((s) => trackFilter === "all" || (s.careerTrack ?? "explorer") === trackFilter)
                .map((student) => {
                const noteCount = notes.filter((n) => n.studentId === student.id).length;
                return (
                  <div
                    key={student.id}
                    className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-semibold tracking-tight text-slate-900">
                            {student.fullName}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Class {student.classLevel} • {student.city}
                          </p>
                          {student.assignedSubject && (
                            <span className="inline-flex mt-1.5 rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                              Your Subject: {student.assignedSubject}
                            </span>
                          )}
                        </div>
                        <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          {student.growthLevel}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <select
                          aria-label={`Career track for ${student.fullName}`}
                          value={student.careerTrack ?? "explorer"}
                          onChange={(e) =>
                            handleChangeStudentTrack(
                              student.id,
                              e.target.value as CareerTrack
                            )
                          }
                          className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 focus:outline-none focus:border-indigo-500"
                        >
                          {CAREER_TRACKS.map((tr) => (
                            <option key={tr.id} value={tr.id}>
                              {tr.shortLabel}
                            </option>
                          ))}
                        </select>
                        {student.boardFocus && (
                          <span className="shrink-0 rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                            Board
                          </span>
                        )}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-slate-500">Consistency</p>
                          <p className="font-semibold text-slate-900 text-sm tabular-nums mt-0.5">
                            {student.consistencyScore} pts
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">Last Active</p>
                          <p className="font-medium text-slate-700 mt-1">
                            {student.lastActive}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAssignStudent(student);
                          setTaskTitle("");
                          setTaskDesc("");
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Assign Task
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNoteStudent(student);
                          setNewNoteText("");
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                      >
                        <StickyNote className="h-3.5 w-3.5 text-slate-500" />
                        Notes{noteCount > 0 ? ` (${noteCount})` : ""}
                      </button>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "sessions" && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateSession}
            className="rounded-xl bg-white p-5 border border-slate-200 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Schedule New Session
              </h2>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useBuiltInCall}
                  onChange={(e) => setUseBuiltInCall(e.target.checked)}
                  className="accent-indigo-600"
                />
                Use built-in OmegaX Video Call (Free)
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Session title"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as "1on1" | "group")}
                className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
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
                className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              {!useBuiltInCall ? (
                <input
                  type="url"
                  required
                  placeholder="Custom meeting link (Google Meet / Zoom)"
                  value={sessionLink}
                  onChange={(e) => setSessionLink(e.target.value)}
                  className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              ) : (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 flex items-center gap-2">
                  <Video className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                  Auto-creates a private video room inside OmegaX.
                </div>
              )}
            </div>
            {overlapWarning && (
              <p className="border-l-2 border-rose-500 pl-3 text-xs text-rose-700 bg-rose-50 py-2 rounded-r-md">
                {overlapWarning}
              </p>
            )}
            {students.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Invite Students {sessionType === "1on1" ? "(pick 1)" : "(select all that apply)"}
                </p>
                <div className="flex flex-wrap gap-1.5">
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
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                          checked
                            ? "bg-indigo-600 border-indigo-600 text-white"
                            : "bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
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
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Create Session
            </button>
          </form>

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
              events={mentorCalendarEvents}
              onEventToast={(msg) => setToast(msg)}
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-xs">
              {sessions.map((session) => (
                <div key={session.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
                        <span className="uppercase tracking-wider font-semibold text-indigo-600">
                          {session.sessionType}
                        </span>
                        <span>•</span>
                        <span>{session.scheduledLabel}</span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-slate-900">{session.title}</h3>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Link
                        href={`/call/${session.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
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
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-slate-500" />
                          Calendar
                        </a>
                      )}
                    </div>
                  </div>
                  {students.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-500 mr-1">Attendance:</span>
                      {students.map((st) => {
                        const attended = Boolean(attendanceMap[`${session.id}:${st.id}`]);
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleToggleAttendance(session.id, st.id)}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-medium border transition cursor-pointer ${
                              attended
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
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
        <div className="flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-4 h-[calc(100dvh-13rem)] min-h-[420px] max-h-[640px] md:h-[560px]">
          <div className="flex md:hidden gap-1.5 overflow-x-auto pb-1 shrink-0">
            {students.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => {
                  setSelectedStudentId(student.id);
                  setUnreadByStudent((prev) => ({ ...prev, [student.id]: 0 }));
                }}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium border transition cursor-pointer inline-flex items-center gap-1.5 ${
                  selectedStudentId === student.id
                    ? "bg-slate-900 text-white border-slate-900 font-semibold"
                    : "bg-white text-slate-600 border-slate-200"
                }`}
              >
                {student.fullName}
                {student.assignedSubject && (
                  <span className="opacity-75 text-[10px]">
                    ({student.assignedSubject})
                  </span>
                )}
                {(unreadByStudent[student.id] ?? 0) > 0 && (
                  <span className="h-4 min-w-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold px-1 inline-flex items-center justify-center">
                    {unreadByStudent[student.id]}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="hidden md:block md:col-span-4 rounded-xl bg-white p-2 space-y-1 overflow-y-auto border border-slate-200 shadow-xs">
            {students.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => {
                  setSelectedStudentId(student.id);
                  setUnreadByStudent((prev) => ({ ...prev, [student.id]: 0 }));
                }}
                className={`w-full text-left rounded-lg px-3.5 py-2.5 transition cursor-pointer flex items-center justify-between gap-2 ${
                  selectedStudentId === student.id
                    ? "bg-slate-100 text-slate-900"
                    : "hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div>
                  <p className="font-semibold text-sm">{student.fullName}</p>
                  <p className="text-[11px] text-slate-500">
                    {student.assignedSubject ? `${student.assignedSubject} • ` : ""}
                    Class {student.classLevel} • {student.lastActive}
                  </p>
                </div>
                {(unreadByStudent[student.id] ?? 0) > 0 && (
                  <span className="h-5 min-w-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold px-1.5 inline-flex items-center justify-center">
                    {unreadByStudent[student.id]}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 md:col-span-8 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/50">
              {activeThread.length === 0 ? (
                <p className="text-[13px] text-slate-400 text-center py-10">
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
              {["Great work!", "Let's meet today at 6 PM", "Please share your draft", "Reviewed your task!"].map((chip) => (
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
              onSubmit={handleSendChat}
              className="p-3 sm:p-3.5 flex items-center gap-2.5 bg-white"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white disabled:opacity-40 cursor-pointer shrink-0 hover:bg-slate-800"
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

      {/* Review Submission Modal */}
      {reviewTask && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-xs p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  Review Submission
                </p>
                <h3 className="text-lg font-semibold tracking-tight text-slate-900 mt-0.5">
                  {reviewTask.studentName} — {reviewTask.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewTask(null)}
                className="text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-[13px] text-slate-700 space-y-3 leading-relaxed">
              <p>{reviewTask.submissionText}</p>
              {(reviewTask.hasAttachment || reviewTask.submissionFileName) && (
                <button
                  type="button"
                  disabled={openingAttachment}
                  onClick={() => handleOpenAttachment(reviewTask.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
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
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setReviewTask(null)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!feedback.trim() || reviewSubmitting}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  {reviewSubmitting ? "Saving..." : "Mark Reviewed"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Task Modal */}
      {assignStudent && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-xs p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  Assign Task
                </p>
                <h3 className="text-lg font-semibold tracking-tight text-slate-900 mt-0.5">
                  {assignStudent.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAssignStudent(null)}
                className="text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Quick Templates
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TASK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.title}
                    type="button"
                    onClick={() => {
                      setTaskTitle(tpl.title);
                      setTaskCategory(tpl.category);
                      setTaskDesc(tpl.description);
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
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
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              <textarea
                rows={3}
                placeholder="Instructions for student..."
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={taskCategory}
                  onChange={(e) => setTaskCategory(e.target.value)}
                  className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
                <select
                  value={deadlineDays}
                  onChange={(e) => setDeadlineDays(e.target.value)}
                  className="rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                >
                  <option value="2">Due in 2 days</option>
                  <option value="3">Due in 3 days</option>
                  <option value="5">Due in 5 days</option>
                  <option value="7">Due in 7 days</option>
                </select>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignStudent(null)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignSubmitting}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-xs p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                  Private Mentor Notes
                </p>
                <h3 className="text-lg font-semibold tracking-tight text-slate-900 mt-0.5">
                  {noteStudent.fullName}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Visible only to Mentor &amp; Core Admin — never shown to the student.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNoteStudent(null)}
                className="text-slate-400 hover:text-slate-900 cursor-pointer"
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
                className="w-full rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
              <button
                type="submit"
                disabled={!newNoteText.trim()}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              >
                Save Private Note
              </button>
            </form>

            <div className="space-y-2.5 pt-3 border-t border-slate-100">
              {notes.filter((n) => n.studentId === noteStudent.id).length === 0 ? (
                <p className="text-xs text-slate-500">No notes yet for this student.</p>
              ) : (
                notes
                  .filter((n) => n.studentId === noteStudent.id)
                  .map((n) => (
                    <div
                      key={n.id}
                      className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs"
                    >
                      <p className="text-slate-700 leading-relaxed">{n.note}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{n.createdLabel}</p>
                    </div>
                  ))
              )}
            </div>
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
