import { TRACK_SLUGS, nextTrackOf, type TrackSlug } from "@/lib/content/tracks";

export const UNLOCK_THRESHOLD = 7;

export type BestScores = Partial<Record<TrackSlug, number>>;

/** Score ≥ 7/10 on track N unlocks track N+1 (prd.md §3.3). */
export function unlocksNext(score: number): boolean {
  return score >= UNLOCK_THRESHOLD;
}

/**
 * Tracks available given the best score per track plus any explicitly
 * unlocked tracks (e.g. imported from guest mode). Track 1 is always open.
 */
export function unlockedTracks(
  bestScores: BestScores,
  extraUnlocked: Iterable<TrackSlug> = [],
): Set<TrackSlug> {
  const unlocked = new Set<TrackSlug>([TRACK_SLUGS[0], ...extraUnlocked]);
  for (const slug of TRACK_SLUGS) {
    const next = nextTrackOf(slug);
    if (next && unlocksNext(bestScores[slug] ?? 0)) unlocked.add(next);
  }
  return unlocked;
}

export function isTrackUnlocked(
  track: TrackSlug,
  bestScores: BestScores,
  extraUnlocked: Iterable<TrackSlug> = [],
): boolean {
  return unlockedTracks(bestScores, extraUnlocked).has(track);
}
