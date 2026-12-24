import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StudentDashboardClient } from "@/components/StudentDashboardClient";

export default async function StudentDashboardPage() {
  const isConfigured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!isConfigured) {
    return <StudentDashboardClient previewMode />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("student_profiles")
    .select("full_name, class_level, city, growth_level, consistency_score")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <StudentDashboardClient
      studentName={profile?.full_name}
      classLevel={profile?.class_level}
      city={profile?.city}
      growthLevel={profile?.growth_level}
      consistencyScore={profile?.consistency_score}
    />
  );
}
