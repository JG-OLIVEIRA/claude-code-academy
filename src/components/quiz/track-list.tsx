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
    <ul
      className="divide-y divide-border border-y-2 border-ink"
      aria-busy={loading}
    >
      {TRACKS.map((track) => {
        const isUnlocked = unlocked.has(track.slug);
        const best = source?.bestScores[track.slug];
        const previous = previousTrackOf(track.slug);
        const previousTitle = TRACKS.find((t) => t.slug === previous)?.title;
        return (
          <li
            key={track.slug}
            className="flex gap-5 py-6"
            data-testid={`track-${track.slug}`}
            data-state={
              loading ? "loading" : isUnlocked ? "unlocked" : "locked"
            }
          >
            <span
              className="bubble mt-1 text-xl"
              data-mark={!loading && best !== undefined ? "pencil" : undefined}
              aria-hidden
            >
              {track.order}
            </span>
            <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h2 className="text-xl font-bold">
                    <span className="sr-only">{track.order}. </span>
                    {track.title}
                  </h2>
                  {!loading && best !== undefined && (
                    <Badge variant="secondary">
                      <Trophy aria-hidden /> Melhor nota: {best}/10
                    </Badge>
                  )}
                </div>
                <p>{track.tagline}</p>
                <p className="text-[0.95rem] text-muted-foreground">
                  {track.topics.join(", ")}.
                </p>
              </div>
              {loading ? (
                <span
                  className="h-11 w-32 animate-pulse rounded-md bg-muted"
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
                <p className="flex max-w-56 items-center gap-2 text-[0.95rem] text-muted-foreground">
                  <Lock className="size-4" aria-hidden />
                  <span>
                    <span className="sr-only">Bloqueada. </span>
                    Faça {UNLOCK_THRESHOLD}/10 em {previousTitle}
                  </span>
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
