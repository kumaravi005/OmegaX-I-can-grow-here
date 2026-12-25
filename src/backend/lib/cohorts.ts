import type { SupabaseClient } from "@supabase/supabase-js";
import { buildCohortSlug, type CareerTrack } from "@/backend/lib/tracks";

/**
 * Ensures a matching cohort row exists for (classLevel, track, board), removes
 * any previous cohort membership for this student, and adds them cleanly.
 */
export async function syncStudentCohort(
  admin: SupabaseClient,
  params: {
    studentId: string;
    classLevel: number;
    careerTrack: CareerTrack;
    board?: string | null;
    mentorId?: string | null;
  }
): Promise<{ cohortId: string; name: string } | null> {
  const { slug, name, classBand, boardScope } = buildCohortSlug(
    params.classLevel,
    params.careerTrack,
    params.board
  );

  // Upsert cohort by unique slug.
  const { data: cohort, error: cohortError } = await admin
    .from("cohorts")
    .upsert(
      {
        slug,
        name,
        career_track: params.careerTrack,
        class_band: classBand,
        board_scope: boardScope,
        ...(params.mentorId ? { mentor_id: params.mentorId } : {}),
      },
      { onConflict: "slug" }
    )
    .select("id, name")
    .single();

  if (cohortError || !cohort) {
    return null;
  }

  // Move student out of any old cohort so they always sit in one clean primary cohort.
  await admin
    .from("cohort_members")
    .delete()
    .eq("student_id", params.studentId)
    .neq("cohort_id", cohort.id);

  await admin.from("cohort_members").upsert(
    {
      cohort_id: cohort.id,
      student_id: params.studentId,
    },
    { onConflict: "cohort_id,student_id" }
  );

  return { cohortId: cohort.id, name: cohort.name };
}
