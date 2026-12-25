import { redirect } from "next/navigation";
import { createClient } from "@/backend/supabase/server";
import { isPreviewModeAllowed, isSupabaseConfigured } from "@/backend/supabase/env";
import { countSlaAlerts } from "@/backend/lib/time";
import type { CareerTrack } from "@/backend/lib/tracks";
import type { CohortGroupData } from "@/frontend/components/CohortGroupPanel";
import {
  AdminDashboardClient,
  type AdminLeadItem,
  type AdminAuditMessage,
  type AdminSubscriptionItem,
} from "@/frontend/components/AdminDashboardClient";
import type {
  MentorSummary,
  StudentMentorLink,
  StudentSummary,
} from "@/frontend/lib/mock-data";

export default async function AdminDashboardPage() {
  if (!isSupabaseConfigured()) {
    if (isPreviewModeAllowed()) {
      return <AdminDashboardClient previewMode />;
    }
    redirect("/login?config=missing");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [
    { data: usersRows },
    { data: studentRows },
    { data: mentorRows },
    { data: assignmentRows },
    { data: leadRows },
    { data: messageRows },
    { data: pendingSubRows },
    { data: subscriptionRows },
    { data: cohortRows },
    { data: cohortMemberRows },
  ] = await Promise.all([
    supabase.from("users").select("id, phone, role, is_active"),
    supabase
      .from("student_profiles")
      .select("id, user_id, full_name, class_level, board, career_track, board_focus, school_name, city, growth_level, consistency_score, streak_days, last_active_at, created_at"),
    supabase
      .from("mentors")
      .select("id, user_id, full_name, bio, expertise"),
    supabase
      .from("mentor_assignments")
      .select("student_id, mentor_id, subject, is_primary"),
    supabase
      .from("clarity_requests")
      .select("id, full_name, class_level, board, career_track, board_focus, mobile, father_name, address, selected_plan, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("messages")
      .select("id, sender_id, receiver_id, content, sent_at")
      .order("sent_at", { ascending: false })
      .limit(50),
    supabase
      .from("submissions")
      .select("id, student_id, submitted_at")
      .is("reviewed_at", null),
    supabase
      .from("subscriptions")
      .select("id, student_id, plan_name, amount_inr, start_date, end_date, status, upi_ref")
      .order("end_date", { ascending: false })
      .limit(100),
    supabase
      .from("cohorts")
      .select("id, name, career_track, class_band, board_scope, mentor_id")
      .order("name", { ascending: true }),
    supabase
      .from("cohort_members")
      .select("cohort_id, student_id"),
  ]);

  const phoneByUserId = new Map<string, string>();
  const roleByUserId = new Map<string, string>();
  const activeByUserId = new Map<string, boolean>();
  for (const row of usersRows ?? []) {
    phoneByUserId.set(row.id, row.phone);
    roleByUserId.set(row.id, row.role);
    activeByUserId.set(row.id, row.is_active !== false);
  }

  const primaryMentorByStudent = new Map<string, string>();
  const mentorStudentCounts = new Map<string, number>();
  for (const a of assignmentRows ?? []) {
    if (a.is_primary) {
      primaryMentorByStudent.set(a.student_id, a.mentor_id);
    }
    mentorStudentCounts.set(a.mentor_id, (mentorStudentCounts.get(a.mentor_id) ?? 0) + 1);
  }

  const mentorNameById = new Map<string, string>();
  for (const m of mentorRows ?? []) {
    mentorNameById.set(m.id, m.full_name);
  }

  const initialMentorLinks: StudentMentorLink[] = (assignmentRows ?? []).map((a) => ({
    studentId: a.student_id,
    mentorId: a.mentor_id,
    mentorName: mentorNameById.get(a.mentor_id) ?? "Mentor",
    subject: a.subject ?? "General Mentorship",
    isPrimary: Boolean(a.is_primary),
  }));

  const nameByUserId = new Map<string, string>();
  const liveStudents: StudentSummary[] = (studentRows ?? []).map((s) => {
    nameByUserId.set(s.user_id, s.full_name);
    return {
      id: s.id,
      userId: s.user_id,
      fullName: s.full_name,
      mobile: phoneByUserId.get(s.user_id) ?? "",
      classLevel: s.class_level,
      board: s.board,
      careerTrack: (s.career_track ?? "explorer") as CareerTrack,
      boardFocus: Boolean(s.board_focus),
      schoolName: s.school_name,
      city: s.city,
      growthLevel: s.growth_level,
      consistencyScore: s.consistency_score,
      streakDays: s.streak_days ?? 0,
      lastActive: new Date(s.last_active_at ?? s.created_at).toLocaleDateString(),
      assignedMentorId: primaryMentorByStudent.get(s.id) ?? null,
      isActive: activeByUserId.get(s.user_id) ?? true,
    };
  });

  const liveMentors: MentorSummary[] = (mentorRows ?? []).map((m) => {
    nameByUserId.set(m.user_id, m.full_name);
    return {
      id: m.id,
      userId: m.user_id,
      fullName: m.full_name,
      mobile: phoneByUserId.get(m.user_id) ?? "",
      expertise: m.expertise ?? [],
      bio: m.bio ?? "",
      studentCount: mentorStudentCounts.get(m.id) ?? 0,
      isActive: activeByUserId.get(m.user_id) ?? true,
    };
  });

  const liveLeads: AdminLeadItem[] = (leadRows ?? []).map((l) => ({
    id: l.id,
    fullName: l.full_name,
    classLevel: l.class_level,
    board: l.board,
    careerTrack: (l.career_track ?? "explorer") as CareerTrack,
    boardFocus: Boolean(l.board_focus),
    mobile: l.mobile,
    fatherName: l.father_name,
    address: l.address,
    selectedPlan: l.selected_plan,
    status: l.status,
    createdAt: new Date(l.created_at).toLocaleDateString(),
  }));

  const liveMessages: AdminAuditMessage[] = (messageRows ?? []).map((msg) => ({
    id: msg.id,
    senderName: nameByUserId.get(msg.sender_id) ?? phoneByUserId.get(msg.sender_id) ?? "User",
    senderRole: roleByUserId.get(msg.sender_id) ?? "user",
    partnerName: nameByUserId.get(msg.receiver_id) ?? phoneByUserId.get(msg.receiver_id) ?? "User",
    content: msg.content,
    timeLabel: new Date(msg.sent_at).toLocaleString(),
  }));

  const slaAlertsCount = countSlaAlerts(pendingSubRows ?? [], 6);

  const studentNameById = new Map<string, string>();
  for (const s of liveStudents) {
    studentNameById.set(s.id, s.fullName);
  }
  const overdueNames = (pendingSubRows ?? [])
    .filter((sub) => countSlaAlerts([sub], 6) > 0)
    .map((sub) => studentNameById.get(sub.student_id) ?? "Student")
    .slice(0, 2);
  const slaSummaryText =
    overdueNames.length > 0 ? overdueNames.join(", ") : undefined;
  const liveSubscriptions: AdminSubscriptionItem[] = (subscriptionRows ?? []).map((sub) => ({
    id: sub.id,
    studentId: sub.student_id,
    studentName: studentNameById.get(sub.student_id) ?? "Student",
    planName: sub.plan_name,
    amountInr: sub.amount_inr,
    startDate: sub.start_date,
    endDate: sub.end_date,
    status: sub.status,
    upiRef: sub.upi_ref,
  }));

  const studentById = new Map(liveStudents.map((s) => [s.id, s]));
  const liveCohorts: CohortGroupData[] = (cohortRows ?? []).map((c) => {
    const members = (cohortMemberRows ?? [])
      .filter((m) => m.cohort_id === c.id)
      .map((m) => studentById.get(m.student_id))
      .filter((s): s is StudentSummary => Boolean(s))
      .map((s) => ({
        studentId: s.id,
        fullName: s.fullName,
        classLevel: s.classLevel,
        board: s.board,
        streakDays: s.streakDays,
        consistencyScore: s.consistencyScore,
        boardFocus: s.boardFocus,
      }));
    return {
      id: c.id,
      name: c.name,
      careerTrack: c.career_track as CareerTrack,
      classBand: c.class_band,
      boardScope: c.board_scope,
      mentorId: c.mentor_id ?? null,
      members,
      messages: [],
    };
  });

  return (
    <AdminDashboardClient
      currentUserId={user.id}
      initialStudents={liveStudents}
      initialMentors={liveMentors}
      initialLeads={liveLeads}
      initialAuditMessages={liveMessages}
      initialSubscriptions={liveSubscriptions}
      initialCohorts={liveCohorts}
      initialMentorLinks={initialMentorLinks}
      slaAlertsCount={slaAlertsCount}
      slaSummaryText={slaSummaryText}
    />
  );
}
