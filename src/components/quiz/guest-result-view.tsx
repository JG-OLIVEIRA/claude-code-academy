"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useGuestState } from "@/hooks/use-guest-state";
import { nextTrackOf } from "@/lib/content/tracks";
import { unlocksNext } from "@/lib/quiz/unlock";
import { ResultSummary } from "./result-summary";

export function GuestResultView({
  id,
  isLoggedIn,
}: {
  id: string;
  isLoggedIn: boolean;
}) {
  const state = useGuestState();
  if (state === null)
    return <p className="text-muted-foreground">Carregando resultado…</p>;

  const result = state.results.find((r) => r.id === id);
  if (!result) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Resultado não encontrado</h1>
        <p className="text-muted-foreground">
          Resultados de convidado ficam salvos apenas no navegador em que a
          rodada foi jogada.
        </p>
        <Link href="/trilhas" className={buttonVariants()}>
          Ver trilhas
        </Link>
      </div>
    );
  }
  return (
    <ResultSummary
      isGuest={!isLoggedIn}
      track={result.track}
      score={result.score}
      durationSeconds={result.durationSeconds}
      unlockedNext={
        unlocksNext(result.score) ? nextTrackOf(result.track) : null
      }
      wrong={result.wrong}
    />
  );
}
