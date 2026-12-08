"use client";

import { ArrowRight, Lock, Trophy } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useGuestState } from "@/hooks/use-guest-state";
import { TRACKS, previousTrackOf, type TrackSlug } from "@/lib/content/tracks";
import {
  UNLOCK_THRESHOLD,
  unlockedTracks,
  type BestScores,
} from "@/lib/quiz/unlock";

type Props = {
  /** Server progress for signed-in users; null means guest (read from localStorage). */
  progress: { bestScores: BestScores; extraUnlocked: TrackSlug[] } | null;
  pending?: boolean;
};

export function TrackList({ progress, pending = false }: Props) {
  const guest = useGuestState();
  const source =
    progress ??
    (guest ? { bestScores: guest.bestScores, extraUnlocked: [] } : null);
  const loading = pending || source === null;
  const unlocked = unlockedTracks(
    source?.bestScores ?? {},
    source?.extraUnlocked ?? [],
  );

  return (
    <ul className="grid gap-4" aria-busy={loading}>
      {TRACKS.map((track) => {
        const isUnlocked = unlocked.has(track.slug);
        const best = source?.bestScores[track.slug];
        const previous = previousTrackOf(track.slug);
        const previousTitle = TRACKS.find((t) => t.slug === previous)?.title;
        return (
          <li
            key={track.slug}
            className="flex flex-col gap-3 rounded-xl border p-5 sm:flex-row sm:items-center"
            data-testid={`track-${track.slug}`}
            data-state={
              loading ? "loading" : isUnlocked ? "unlocked" : "locked"
            }
          >
            <div className="flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold">
                  {track.order}. {track.title}
                </h2>
                {!loading && best !== undefined && (
                  <Badge variant="secondary">
                    <Trophy aria-hidden /> Melhor nota: {best}/10
                  </Badge>
                )}
              </div>
              <p className="text-sm">{track.tagline}</p>
              <p className="text-xs text-muted-foreground">
                {track.topics.join(" · ")}
              </p>
            </div>
            {loading ? (
              <span
                className="h-11 w-32 animate-pulse rounded-lg bg-muted"
                aria-hidden
              />
            ) : isUnlocked ? (
              <Link
                href={`/quiz/${track.slug}`}
                className={buttonVariants({
                  size: "lg",
                  className: "h-11 px-4",
                })}
              >
                {best !== undefined ? "Jogar de novo" : "Jogar"}
                <span className="sr-only"> a trilha {track.title}</span>
                <ArrowRight aria-hidden />
              </Link>
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Lock className="size-4" aria-hidden />
                <span>
                  <span className="sr-only">Bloqueada. </span>
                  Faça {UNLOCK_THRESHOLD}/10 em {previousTitle}
                </span>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
