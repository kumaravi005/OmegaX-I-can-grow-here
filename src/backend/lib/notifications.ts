import type { SupabaseClient } from "@supabase/supabase-js";
import { GROWTH_LEVELS } from "@/frontend/lib/mock-data";

export function computeGrowthLevel(score: number) {
  let result = GROWTH_LEVELS[0].level;
  for (const tier of GROWTH_LEVELS) {
    if (score >= tier.minPoints) {
      result = tier.level;
    }
  }
  return result;
}

export async function createNotification(
  admin: SupabaseClient,
  payload: {
    userId: string;
    type: string;
    title: string;
    message: string;
  }
) {
  try {
    await admin.from("notifications").insert({
      user_id: payload.userId,
      type: payload.type,
      title: payload.title,
      message: payload.message,
    });
  } catch {
    // Notifications are non-blocking side effects.
  }
}

export async function updateStudentActivityAndStreak(
  admin: SupabaseClient,
  studentId: string
): Promise<number> {
  const { data: profile } = await admin
    .from("student_profiles")
    .select("streak_days, last_active_at")
    .eq("id", studentId)
    .single();

  const now = new Date();
  const prevDate = profile?.last_active_at ? new Date(profile.last_active_at) : null;
  let nextStreak = profile?.streak_days ?? 0;

  if (!prevDate || nextStreak <= 0) {
    nextStreak = 1;
  } else {
    const todayKey = now.toISOString().slice(0, 10);
    const prevKey = prevDate.toISOString().slice(0, 10);
    const yesterdayKey = new Date(now.getTime() - 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    if (prevKey === yesterdayKey) {
      nextStreak += 1;
    } else if (prevKey !== todayKey) {
      nextStreak = 1;
    }
  }

  await admin
    .from("student_profiles")
    .update({
      streak_days: nextStreak,
      last_active_at: now.toISOString(),
    })
    .eq("id", studentId);

  return nextStreak;
}

export async function awardStudentAchievements(
  admin: SupabaseClient,
  studentId: string
) {
  try {
    const [
      { data: profile },
      { data: allAchievements },
      { data: earnedRows },
      { data: reviewedTasks },
    ] = await Promise.all([
      admin
        .from("student_profiles")
        .select("user_id, consistency_score, streak_days")
        .eq("id", studentId)
        .single(),
      admin.from("achievements").select("id, title"),
      admin
        .from("student_achievements")
        .select("achievement_id")
        .eq("student_id", studentId),
      admin
        .from("student_tasks")
        .select("id, tasks(category)")
        .eq("student_id", studentId)
        .eq("status", "reviewed"),
    ]);

    if (!profile || !allAchievements || allAchievements.length === 0) return;

    const earnedSet = new Set((earnedRows ?? []).map((r) => r.achievement_id));
    const reviewedCount = (reviewedTasks ?? []).length;
    const commCount = (reviewedTasks ?? []).filter((row) => {
      const t = Array.isArray(row.tasks) ? row.tasks[0] : row.tasks;
      return (t?.category ?? "").toLowerCase().includes("communicat");
    }).length;

    const unlockedTitles = new Set<string>();
    if (reviewedCount >= 1) unlockedTitles.add("First Step");
    if (reviewedCount >= 3) unlockedTitles.add("Discovery Graduate");
    if (commCount >= 3) unlockedTitles.add("Sharp Communicator");
    if ((profile.streak_days ?? 0) >= 5) unlockedTitles.add("5-Day Spark");
    if ((profile.streak_days ?? 0) >= 30) unlockedTitles.add("30-Day Habit Builder");
    if ((profile.consistency_score ?? 0) >= 1000) unlockedTitles.add("OmegaX Elite");

    const toInsert: { student_id: string; achievement_id: string }[] = [];
    const newlyUnlockedTitles: string[] = [];

    for (const ach of allAchievements) {
      if (unlockedTitles.has(ach.title) && !earnedSet.has(ach.id)) {
        toInsert.push({ student_id: studentId, achievement_id: ach.id });
        newlyUnlockedTitles.push(ach.title);
      }
    }

    if (toInsert.length > 0) {
      await admin.from("student_achievements").insert(toInsert);
      for (const title of newlyUnlockedTitles) {
        await createNotification(admin, {
          userId: profile.user_id,
          type: "achievement",
          title: `Badge Unlocked: ${title}`,
          message: "Keep up the consistency to unlock your next OmegaX milestone!",
        });
      }
    }
  } catch {
    // Non-blocking side effect.
  }
}
