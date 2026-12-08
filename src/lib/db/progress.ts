import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { isTrackSlug, type TrackSlug } from "@/lib/content/tracks";
import type { BestScores } from "@/lib/quiz/unlock";

export type TrackProgressRow = {
  track: string;
  best_score: number;
  best_duration_seconds: number | null;
  best_achieved_at: string | null;
  unlocked: boolean;
};

export type UserProgress = {
  bestScores: BestScores;
  /** Tracks marked unlocked in the DB (e.g. imported from guest mode). */
  extraUnlocked: TrackSlug[];
  rows: TrackProgressRow[];
};

export async function getUserProgress(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserProgress> {
  const { data, error } = await supabase
    .from("track_progress")
    .select(
      "track, best_score, best_duration_seconds, best_achieved_at, unlocked",
    )
    .eq("user_id", userId);
  if (error) throw error;

  const rows = (data ?? []) as TrackProgressRow[];
  const bestScores: BestScores = {};
  const extraUnlocked: TrackSlug[] = [];
  for (const row of rows) {
    if (!isTrackSlug(row.track)) continue;
    bestScores[row.track] = row.best_score;
    if (row.unlocked) extraUnlocked.push(row.track);
  }
  return { bestScores, extraUnlocked, rows };
}

export type AnswerHistory = {
  seen: Set<string>;
  /** Questions whose most recent answer was wrong. */
  wrong: Set<string>;
};

/** Latest answer per question across the user's attempts (optionally for one track). */
export async function getAnswerHistory(
  supabase: SupabaseClient,
  userId: string,
  track?: TrackSlug,
): Promise<
  AnswerHistory & {
    latest: Map<string, { isCorrect: boolean; answeredAt: string }>;
  }
> {
  let query = supabase
    .from("attempt_answers")
    .select(
      "question_id, is_correct, answered_at, attempts!inner(user_id, track)",
    )
    .eq("attempts.user_id", userId)
    .order("answered_at", { ascending: true });
  if (track) query = query.eq("attempts.track", track);

  const { data, error } = await query;
  if (error) throw error;

  const latest = new Map<string, { isCorrect: boolean; answeredAt: string }>();
  for (const row of data ?? []) {
    latest.set(row.question_id, {
      isCorrect: row.is_correct,
      answeredAt: row.answered_at,
    });
  }
  const seen = new Set(latest.keys());
  const wrong = new Set(
    [...latest].filter(([, v]) => !v.isCorrect).map(([id]) => id),
  );
  return { seen, wrong, latest };
}
