import { redirect } from "next/navigation";
import { createClient } from "@/backend/supabase/server";
import { isPreviewModeAllowed, isSupabaseConfigured } from "@/backend/supabase/env";
import { buildJitsiRoomUrl } from "@/backend/lib/calendar";
import { MOCK_SESSIONS } from "@/frontend/lib/mock-data";
import { VideoCallRoom } from "@/frontend/components/VideoCallRoom";

export default async function VideoCallPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  if (!isSupabaseConfigured()) {
    if (!isPreviewModeAllowed()) {
      redirect("/login?config=missing");
    }
    const mockSession =
      MOCK_SESSIONS.find((s) => s.id === sessionId) ?? MOCK_SESSIONS[0];
    return (
      <VideoCallRoom
        sessionTitle={mockSession.title}
        mentorName={mockSession.mentorName}
        scheduledLabel={mockSession.scheduledLabel}
        roomUrl={buildJitsiRoomUrl(mockSession.id)}
        backHref="/student"
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: userRow } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  const backHref =
    userRow?.role === "mentor"
      ? "/mentor"
      : userRow?.role === "core_admin"
      ? "/admin"
      : "/student";

  const { data: session } = await supabase
    .from("sessions")
    .select("id, title, meeting_link, scheduled_at, mentors(full_name)")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session) {
    redirect(backHref);
  }

  const mentorObj = Array.isArray(session.mentors)
    ? session.mentors[0]
    : session.mentors;

  const roomUrl =
    session.meeting_link && session.meeting_link.startsWith("https://meet.jit.si/")
      ? session.meeting_link
      : buildJitsiRoomUrl(session.id);

  return (
    <VideoCallRoom
      sessionTitle={session.title}
      mentorName={mentorObj?.full_name ?? "Mentor"}
      scheduledLabel={new Date(session.scheduled_at).toLocaleString()}
      roomUrl={roomUrl}
      backHref={backHref}
    />
  );
}
