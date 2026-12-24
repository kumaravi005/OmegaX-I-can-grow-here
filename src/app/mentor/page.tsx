import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MentorDashboardClient } from "@/components/MentorDashboardClient";

export default async function MentorDashboardPage() {
  const isConfigured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!isConfigured) {
    return <MentorDashboardClient previewMode />;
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

  let assignedCount = 0;
  if (mentor?.id) {
    const { count } = await supabase
      .from("mentor_assignments")
      .select("id", { count: "exact", head: true })
      .eq("mentor_id", mentor.id);
    assignedCount = count ?? 0;
  }

  return (
    <MentorDashboardClient
      mentorName={mentor?.full_name}
      assignedCount={assignedCount}
    />
  );
}
