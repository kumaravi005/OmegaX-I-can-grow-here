import { redirect } from "next/navigation";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import { isPreviewModeAllowed, isSupabaseConfigured } from "@/backend/supabase/env";
import { getHoursUntil, getMinutesUntil } from "@/backend/lib/time";
import type { CareerTrack } from "@/backend/lib/tracks";
import type { CohortGroupData } from "@/frontend/components/CohortGroupPanel";
import { StudentDashboardClient } from "@/frontend/components/StudentDashboardClient";
import type {
  AchievementItem,
  AssignedMentorItem,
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
    .select("id, full_name, class_level, city, board, career_track, board_focus, growth_level, consistency_score, streak_days")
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
      .select("mentor_id, subject, is_primary, mentors(id, user_id, full_name)")
      .eq("student_id", profile.id)
      .order("is_primary", { ascending: false }),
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

  const assignedMentors: AssignedMentorItem[] = (assignmentRows ?? [])
    .map((row) => {
      const mRec = row.mentors as
        | { id: string; user_id: string; full_name: string }
        | { id: string; user_id: string; full_name: string }[]
        | null;
      const m = Array.isArray(mRec) ? mRec[0] : mRec;
      if (!m) return null;
      return {
        mentorId: m.id,
        mentorUserId: m.user_id,
        fullName: m.full_name,
        subject: row.subject ?? "General Mentorship",
        isPrimary: Boolean(row.is_primary),
      };
    })
    .filter((item): item is AssignedMentorItem => item !== null);

  const primaryMentor =
    assignedMentors.find((m) => m.isPrimary) ?? assignedMentors[0] ?? null;
  const mentorByUserId = new Map<string, AssignedMentorItem>();
  for (const m of assignedMentors) {
    mentorByUserId.set(m.mentorUserId, m);
  }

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

  const liveMessages: ChatMessage[] = (messageRows ?? []).map((m) => {
    const isMine = m.sender_id === user.id;
    const otherUserId = isMine ? m.receiver_id : m.sender_id;
    const otherMentor = mentorByUserId.get(otherUserId);
    return {
      id: m.id,
      senderRole: isMine ? "student" : "mentor",
      senderName: isMine ? profile.full_name : (otherMentor?.fullName ?? "Mentor"),
      partnerId: otherUserId,
      partnerName: otherMentor?.fullName ?? "Mentor",
      content: m.content,
      timeLabel: new Date(m.sent_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      isRead: Boolean(m.read_at),
    };
  });

  const unreadByMentor: Record<string, number> = {};
  for (const m of messageRows ?? []) {
    if (m.receiver_id === user.id && !m.read_at) {
      unreadByMentor[m.sender_id] = (unreadByMentor[m.sender_id] ?? 0) + 1;
    }
  }
  const unreadChatCount = Object.values(unreadByMentor).reduce((a, b) => a + b, 0);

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

  // Load student's assigned cohort + peer streak board safely via admin client.
  let studentCohort: CohortGroupData | null = null;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createAdminClient();
    const { data: membership } = await admin
      .from("cohort_members")
      .select("cohort_id, cohorts(id, name, career_track, class_band, board_scope)")
      .eq("student_id", profile.id)
      .limit(1)
      .maybeSingle();

    const cohObj = membership?.cohorts
      ? Array.isArray(membership.cohorts)
        ? membership.cohorts[0]
        : membership.cohorts
      : null;

    if (cohObj) {
      const [{ data: memberRows }, { data: cohMsgRows }] = await Promise.all([
        admin
          .from("cohort_members")
          .select("student_profiles(id, full_name, class_level, board, streak_days, consistency_score, board_focus)")
          .eq("cohort_id", cohObj.id),
        admin
          .from("cohort_messages")
          .select("id, sender_id, sender_name, sender_role, content, sent_at")
          .eq("cohort_id", cohObj.id)
          .order("sent_at", { ascending: true })
          .limit(80),
      ]);

      studentCohort = {
        id: cohObj.id,
        name: cohObj.name,
        careerTrack: cohObj.career_track as CareerTrack,
        classBand: cohObj.class_band,
        boardScope: cohObj.board_scope,
        members: (memberRows ?? [])
          .map((m) => {
            const sp = Array.isArray(m.student_profiles)
              ? m.student_profiles[0]
              : m.student_profiles;
            if (!sp) return null;
            return {
              studentId: sp.id,
              fullName: sp.full_name,
              classLevel: sp.class_level,
              board: sp.board,
              streakDays: sp.streak_days ?? 0,
              consistencyScore: sp.consistency_score ?? 0,
              boardFocus: Boolean(sp.board_focus),
            };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null),
        messages: (cohMsgRows ?? []).map((cm) => ({
          id: cm.id,
          senderId: cm.sender_id,
          senderName: cm.sender_name,
          senderRole: cm.sender_role,
          content: cm.content,
          timeLabel: new Date(cm.sent_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        })),
      };
    }
  }

  return (
    <StudentDashboardClient
      currentUserId={user.id}
      studentProfileId={profile.id}
      mentorUserId={primaryMentor?.mentorUserId}
      mentorName={primaryMentor?.fullName}
      assignedMentors={assignedMentors}
      initialUnreadByMentor={unreadByMentor}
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
      initialCohort={studentCohort}
    />
  );
}
