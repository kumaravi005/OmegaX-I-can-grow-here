import { redirect } from "next/navigation";
import { createClient } from "@/backend/supabase/server";
import { isPreviewModeAllowed, isSupabaseConfigured } from "@/backend/supabase/env";
import { getMinutesUntil, getSlaHoursRemaining } from "@/backend/lib/time";
import { MentorDashboardClient } from "@/frontend/components/MentorDashboardClient";
import type {
  ChatMessage,
  MentorNoteItem,
  ResourceItem,
  SessionItem,
  StudentSummary,
  TaskItem,
  WeeklyCheckinItem,
} from "@/frontend/lib/mock-data";

export default async function MentorDashboardPage() {
  if (!isSupabaseConfigured()) {
    if (isPreviewModeAllowed()) {
      return <MentorDashboardClient previewMode />;
    }
    redirect("/login?config=missing");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: mentor } = await supabase
    .from("mentors")
    .select("id, full_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!mentor) {
    return (
      <MentorDashboardClient
        currentUserId={user.id}
        mentorName="Mentor"
        initialStudents={[]}
        initialTasks={[]}
        initialSessions={[]}
        initialMessages={[]}
      />
    );
  }

  const [
    { data: assignments },
    { data: sessionRows },
    { data: messageRows },
  ] = await Promise.all([
    supabase
      .from("mentor_assignments")
      .select(
        "student_profiles(id, user_id, full_name, class_level, school_name, city, growth_level, consistency_score, streak_days, last_active_at, created_at)"
      )
      .eq("mentor_id", mentor.id),
    supabase
      .from("sessions")
      .select("id, title, description, session_type, meeting_link, scheduled_at, session_attendees(student_id, attended)")
      .eq("mentor_id", mentor.id)
      .order("scheduled_at", { ascending: true }),
    supabase
      .from("messages")
      .select("id, sender_id, receiver_id, content, sent_at, read_at")
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order("sent_at", { ascending: true }),
  ]);

  const studentNameById = new Map<string, string>();
  const studentByUserId = new Map<string, StudentSummary>();

  const liveStudents: StudentSummary[] = (assignments ?? [])
    .map((a) => {
      const sp = Array.isArray(a.student_profiles)
        ? a.student_profiles[0]
        : a.student_profiles;
      if (!sp) return null;
      const summary: StudentSummary = {
        id: sp.id,
        userId: sp.user_id,
        fullName: sp.full_name,
        mobile: "",
        classLevel: sp.class_level,
        schoolName: sp.school_name,
        city: sp.city,
        growthLevel: sp.growth_level,
        consistencyScore: sp.consistency_score,
        streakDays: sp.streak_days ?? 0,
        lastActive: new Date(sp.last_active_at ?? sp.created_at).toLocaleDateString(),
        assignedMentorId: mentor.id,
      };
      studentNameById.set(sp.id, sp.full_name);
      studentByUserId.set(sp.user_id, summary);
      return summary;
    })
    .filter((item): item is StudentSummary => item !== null);

  const studentIds = liveStudents.map((s) => s.id);
  let liveTasks: TaskItem[] = [];
  let liveNotes: MentorNoteItem[] = [];
  let liveCheckins: WeeklyCheckinItem[] = [];
  let liveResources: ResourceItem[] = [];

  if (studentIds.length > 0) {
    const [
      { data: taskRows },
      { data: noteRows },
      { data: checkinRows },
    ] = await Promise.all([
      supabase
        .from("student_tasks")
        .select(
          "id, student_id, status, deadline, assigned_at, extension_status, extension_reason, tasks(title, description, category, task_type), submissions(content, attachment_url, mentor_feedback, submitted_at, reviewed_at)"
        )
        .in("student_id", studentIds)
        .order("assigned_at", { ascending: false }),
      supabase
        .from("mentor_notes")
        .select("id, student_id, note, created_at")
        .eq("mentor_id", mentor.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("weekly_checkins")
        .select("id, student_id, mood, hours_studied, note, created_at")
        .in("student_id", studentIds)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    liveNotes = (noteRows ?? []).map((n) => ({
      id: n.id,
      studentId: n.student_id,
      note: n.note,
      createdLabel: new Date(n.created_at).toLocaleDateString(),
    }));

    liveCheckins = (checkinRows ?? []).map((c) => ({
      id: c.id,
      studentId: c.student_id,
      studentName: studentNameById.get(c.student_id) ?? "Student",
      mood: c.mood,
      hoursStudied: Number(c.hours_studied),
      note: c.note,
      createdLabel: new Date(c.created_at).toLocaleDateString(),
    }));

    liveTasks = (taskRows ?? []).map((row) => {
      const t = Array.isArray(row.tasks) ? row.tasks[0] : row.tasks;
      const sub = Array.isArray(row.submissions) ? row.submissions[0] : row.submissions;
      const slaHoursRemaining =
        row.status === "submitted" && sub?.submitted_at
          ? getSlaHoursRemaining(sub.submitted_at, 8)
          : undefined;

      return {
        id: row.id,
        title: t?.title ?? "Assigned Task",
        description: t?.description ?? "",
        category: t?.category ?? "General",
        taskType: (t?.task_type ?? "custom") as "template" | "custom",
        status: row.status,
        dueLabel:
          row.status === "submitted" && sub?.submitted_at
            ? `Submitted ${new Date(sub.submitted_at).toLocaleDateString()}`
            : `Due ${new Date(row.deadline).toLocaleDateString()}`,
        deadlineIso: row.deadline,
        submissionText: sub?.content ?? undefined,
        submissionFileName: sub?.attachment_url ? "Attachment uploaded" : undefined,
        hasAttachment: Boolean(sub?.attachment_url),
        mentorFeedback: sub?.mentor_feedback ?? undefined,
        reviewedAt: sub?.reviewed_at
          ? new Date(sub.reviewed_at).toLocaleDateString()
          : undefined,
        studentId: row.student_id,
        studentName: studentNameById.get(row.student_id) ?? "Student",
        slaHoursRemaining,
        extensionStatus: (row.extension_status ?? "none") as TaskItem["extensionStatus"],
        extensionReason: row.extension_reason ?? undefined,
      };
    });
  }

  const initialAttendanceMap: Record<string, boolean> = {};
  for (const s of sessionRows ?? []) {
    const attendees = Array.isArray(s.session_attendees) ? s.session_attendees : [];
    for (const a of attendees) {
      if (a.attended) {
        initialAttendanceMap[`${s.id}:${a.student_id}`] = true;
      }
    }
  }

  const liveSessions: SessionItem[] = (sessionRows ?? []).map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    sessionType: s.session_type,
    mentorName: mentor.full_name,
    scheduledLabel: new Date(s.scheduled_at).toLocaleString(),
    scheduledIso: s.scheduled_at,
    startsInMinutes: getMinutesUntil(s.scheduled_at),
    meetingLink: s.meeting_link,
  }));

  const liveMessages: ChatMessage[] = (messageRows ?? []).map((m) => {
    const isMine = m.sender_id === user.id;
    const partner = studentByUserId.get(isMine ? m.receiver_id : m.sender_id);
    return {
      id: m.id,
      senderRole: isMine ? "mentor" : "student",
      senderName: isMine ? mentor.full_name : (partner?.fullName ?? "Student"),
      partnerId: partner?.id ?? "",
      partnerName: partner?.fullName ?? "Student",
      content: m.content,
      timeLabel: new Date(m.sent_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      isRead: Boolean(m.read_at),
    };
  });

  const unreadByStudent: Record<string, number> = {};
  for (const m of messageRows ?? []) {
    if (m.receiver_id === user.id && !m.read_at) {
      const partner = studentByUserId.get(m.sender_id);
      if (partner) {
        unreadByStudent[partner.id] = (unreadByStudent[partner.id] ?? 0) + 1;
      }
    }
  }

  const { data: resourceRows } = await supabase
    .from("resources")
    .select("id, title, description, url, kind, category")
    .order("created_at", { ascending: false })
    .limit(50);

  liveResources = (resourceRows ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    url: r.url,
    kind: r.kind,
    category: r.category,
  }));

  return (
    <MentorDashboardClient
      currentUserId={user.id}
      mentorId={mentor.id}
      mentorName={mentor.full_name}
      initialStudents={liveStudents}
      initialTasks={liveTasks}
      initialSessions={liveSessions}
      initialMessages={liveMessages}
      initialNotes={liveNotes}
      initialCheckins={liveCheckins}
      initialResources={liveResources}
      initialAttendanceMap={initialAttendanceMap}
      initialUnreadByStudent={unreadByStudent}
    />
  );
}
