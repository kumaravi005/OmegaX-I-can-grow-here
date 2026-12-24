import { redirect } from "next/navigation";
import { createClient } from "@/backend/supabase/server";
import { isPreviewModeAllowed, isSupabaseConfigured } from "@/backend/supabase/env";
import { getHoursUntil, getMinutesUntil } from "@/backend/lib/time";
import { StudentDashboardClient } from "@/frontend/components/StudentDashboardClient";
import type {
  AchievementItem,
  ChatMessage,
  ResourceItem,
  SessionItem,
  TaskItem,
} from "@/frontend/lib/mock-data";

export default async function StudentDashboardPage() {
  if (!isSupabaseConfigured()) {
    if (isPreviewModeAllowed()) {
      return <StudentDashboardClient previewMode />;
    }
    redirect("/login?config=missing");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("student_profiles")
    .select("id, full_name, class_level, city, growth_level, consistency_score, streak_days")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile) {
    return (
      <StudentDashboardClient
        currentUserId={user.id}
        studentName="Student"
        initialTasks={[]}
        initialSessions={[]}
        initialMessages={[]}
        initialAchievements={[]}
      />
    );
  }

  const [
    { data: assignmentRows },
    { data: studentTaskRows },
    { data: sessionRows },
    { data: attendeeRows },
    { data: messageRows },
    { data: allAchievements },
    { data: earnedAchievements },
    { data: resourceRows },
  ] = await Promise.all([
    supabase
      .from("mentor_assignments")
      .select("mentor_id, mentors(id, user_id, full_name)")
      .eq("student_id", profile.id)
      .eq("is_primary", true)
      .limit(1),
    supabase
      .from("student_tasks")
      .select(
        "id, status, deadline, assigned_at, extension_status, extension_reason, tasks(title, description, category, task_type), submissions(content, attachment_url, mentor_feedback, reviewed_at, submitted_at)"
      )
      .eq("student_id", profile.id)
      .order("assigned_at", { ascending: false }),
    supabase
      .from("sessions")
      .select("id, title, description, session_type, meeting_link, scheduled_at, mentors(full_name)")
      .order("scheduled_at", { ascending: true }),
    supabase
      .from("session_attendees")
      .select("session_id")
      .eq("student_id", profile.id),
    supabase
      .from("messages")
      .select("id, sender_id, receiver_id, content, sent_at, read_at")
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order("sent_at", { ascending: true }),
    supabase.from("achievements").select("id, title, description"),
    supabase
      .from("student_achievements")
      .select("achievement_id")
      .eq("student_id", profile.id),
    supabase
      .from("resources")
      .select("id, title, description, url, kind, category")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const primaryAssignment = assignmentRows?.[0];
  const mentorRecord = primaryAssignment?.mentors as
    | { id: string; user_id: string; full_name: string }
    | { id: string; user_id: string; full_name: string }[]
    | null;
  const mentorInfo = Array.isArray(mentorRecord) ? mentorRecord[0] : mentorRecord;

  const liveTasks: TaskItem[] = (studentTaskRows ?? []).map((row) => {
    const taskObj = Array.isArray(row.tasks) ? row.tasks[0] : row.tasks;
    const subObj = Array.isArray(row.submissions) ? row.submissions[0] : row.submissions;
    const diffHours = getHoursUntil(row.deadline);
    const dueLabel =
      row.status === "reviewed"
        ? `Reviewed ${subObj?.reviewed_at ? new Date(subObj.reviewed_at).toLocaleDateString() : ""}`.trim()
        : row.status === "submitted"
        ? `Submitted ${subObj?.submitted_at ? new Date(subObj.submitted_at).toLocaleDateString() : ""}`.trim()
        : diffHours >= 24
        ? `Due in ${Math.floor(diffHours / 24)}d`
        : diffHours > 0
        ? `Due in ${diffHours}h`
        : "Due soon";

    return {
      id: row.id,
      title: taskObj?.title ?? "Assigned Task",
      description: taskObj?.description ?? "",
      category: taskObj?.category ?? "General",
      taskType: (taskObj?.task_type ?? "custom") as "template" | "custom",
      status: row.status,
      dueLabel,
      deadlineIso: row.deadline,
      submissionText: subObj?.content ?? undefined,
      submissionFileName: subObj?.attachment_url ? "Attachment uploaded" : undefined,
      hasAttachment: Boolean(subObj?.attachment_url),
      mentorFeedback: subObj?.mentor_feedback ?? undefined,
      reviewedAt: subObj?.reviewed_at
        ? new Date(subObj.reviewed_at).toLocaleDateString()
        : undefined,
      studentId: profile.id,
      studentName: profile.full_name,
      extensionStatus: (row.extension_status ?? "none") as TaskItem["extensionStatus"],
      extensionReason: row.extension_reason ?? undefined,
    };
  });

  const invitedSessionIds = new Set((attendeeRows ?? []).map((a) => a.session_id));
  const liveSessions: SessionItem[] = (sessionRows ?? [])
    .filter((s) => s.session_type === "global" || invitedSessionIds.has(s.id))
    .map((s) => {
      const m = Array.isArray(s.mentors) ? s.mentors[0] : s.mentors;
      const startsInMinutes = getMinutesUntil(s.scheduled_at);
      return {
        id: s.id,
        title: s.title,
        description: s.description,
        sessionType: s.session_type,
        mentorName: m?.full_name ?? "Mentor",
        scheduledLabel: new Date(s.scheduled_at).toLocaleString(),
        scheduledIso: s.scheduled_at,
        startsInMinutes,
        meetingLink: s.meeting_link,
      };
    });

  const liveMessages: ChatMessage[] = (messageRows ?? []).map((m) => ({
    id: m.id,
    senderRole: m.sender_id === user.id ? "student" : "mentor",
    senderName:
      m.sender_id === user.id ? profile.full_name : (mentorInfo?.full_name ?? "Mentor"),
    partnerId: profile.id,
    partnerName: profile.full_name,
    content: m.content,
    timeLabel: new Date(m.sent_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    isRead: Boolean(m.read_at),
  }));

  const unreadChatCount = (messageRows ?? []).filter(
    (m) => m.receiver_id === user.id && !m.read_at
  ).length;

  const earnedSet = new Set((earnedAchievements ?? []).map((e) => e.achievement_id));
  const liveAchievements: AchievementItem[] = (allAchievements ?? []).map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    unlocked: earnedSet.has(a.id),
  }));

  const liveResources: ResourceItem[] = (resourceRows ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    url: r.url,
    kind: r.kind,
    category: r.category,
  }));

  return (
    <StudentDashboardClient
      currentUserId={user.id}
      studentProfileId={profile.id}
      mentorUserId={mentorInfo?.user_id}
      mentorName={mentorInfo?.full_name}
      studentName={profile.full_name}
      classLevel={profile.class_level}
      city={profile.city}
      growthLevel={profile.growth_level}
      consistencyScore={profile.consistency_score}
      streakDays={profile.streak_days ?? 0}
      unreadChatCount={unreadChatCount}
      initialTasks={liveTasks}
      initialSessions={liveSessions}
      initialMessages={liveMessages}
      initialAchievements={liveAchievements}
      initialResources={liveResources}
    />
  );
}
