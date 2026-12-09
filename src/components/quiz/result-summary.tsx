"use client";

import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  PartyPopper,
  RotateCcw,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { CONCEPTS, conceptHref } from "@/lib/content/concepts";
import type { AnswerFeedback, PublicQuestion } from "@/lib/content/schema";
import { getTrack, type TrackSlug } from "@/lib/content/tracks";
import { resultBand } from "@/lib/quiz/scoring";

type Wrong = PublicQuestion & AnswerFeedback & { userAnswer: boolean };

type Props = {
  isGuest: boolean;
  track: TrackSlug;
  score: number;
  durationSeconds: number;
  unlockedNext: TrackSlug | null;
  wrong: Wrong[];
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m} min ${s} s` : `${s} s`;
}

export function ResultSummary({
  isGuest,
  track,
  score,
  durationSeconds,
  unlockedNext,
  wrong,
}: Props) {
  const band = resultBand(score);
  const trackInfo = getTrack(track);
  const next = unlockedNext ? getTrack(unlockedNext) : null;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-ink pb-6">
        <div className="space-y-2">
          <p className="text-muted-foreground">Trilha {trackInfo.title}</p>
          <h1 className="type-wide text-4xl text-balance sm:text-5xl">
            {band.label}
          </h1>
          <p className="text-muted-foreground">
            Tempo: {formatDuration(durationSeconds)}
          </p>
        </div>
        <p
          className="type-wide text-7xl leading-none tabular-nums sm:text-8xl"
          data-testid="score"
        >
          {score}
          <span className="text-3xl text-muted-foreground">/10</span>
        </p>
      </header>

      {next && (
        <p
          role="status"
          className="flex items-center gap-3 rounded-sm border-l-[6px] border-success bg-sheet p-4 font-semibold"
          data-testid="unlocked"
        >
          <PartyPopper className="size-5 shrink-0" aria-hidden />
          Trilha {next.title} desbloqueada!
        </p>
      )}

      {isGuest && (
        <div className="space-y-3 rounded-sm border-2 border-ink p-5">
          <p className="font-medium">
            Crie sua conta para salvar progresso e entrar no ranking.
          </p>
          <p className="text-sm text-muted-foreground">
            Só com seu e-mail, sem senha. Seus desbloqueios de convidado são
            importados.
          </p>
          <Link
            href="/login"
            onClick={() =>
              trackEvent("signup_cta_clicked", { from: "resultado" })
            }
            className={buttonVariants({ className: "h-11 px-4" })}
          >
            <UserPlus aria-hidden /> Criar conta
          </Link>
        </div>
      )}

      <nav aria-label="Próximos passos" className="flex flex-wrap gap-3">
        {!isGuest && wrong.length > 0 && (
          <Link
            href="/revisao"
            className={buttonVariants({
              variant: "outline",
              className: "h-11 px-4",
            })}
          >
            <BookOpen aria-hidden /> Revisar erros
          </Link>
        )}
        <Link
          href={`/quiz/${track}`}
          className={buttonVariants({
            variant: "outline",
            className: "h-11 px-4",
          })}
        >
          <RotateCcw aria-hidden /> Jogar de novo
        </Link>
        {next ? (
          <Link
            href={`/quiz/${next.slug}`}
            className={buttonVariants({ className: "h-11 px-4" })}
          >
            Próxima trilha <ArrowRight aria-hidden />
          </Link>
        ) : (
          <Link
            href="/trilhas"
            className={buttonVariants({ className: "h-11 px-4" })}
          >
            Ver trilhas <ArrowRight aria-hidden />
          </Link>
        )}
      </nav>

      {wrong.length > 0 ? (
        <section aria-labelledby="erros" className="space-y-4">
          <h2 id="erros" className="text-2xl font-bold">
            O que você errou ({wrong.length})
          </h2>
          <ul className="divide-y divide-border border-y border-border">
            {wrong.map((w) => (
              <WrongItem key={w.questionId} item={w} />
            ))}
          </ul>
        </section>
      ) : (
        <p className="text-muted-foreground">Nenhum erro nesta rodada.</p>
      )}
    </div>
  );
}

export function WrongItem({ item }: { item: Wrong }) {
  const concept = item.conceptSlug
    ? CONCEPTS.find((c) => c.slug === item.conceptSlug)
    : undefined;
  return (
    <li className="space-y-2 py-5">
      <p className="text-lg font-semibold">{item.statement}</p>
      <p className="flex flex-wrap items-center gap-x-2">
        <span className="bubble" data-mark="wrong" aria-hidden>
          {item.userAnswer ? "V" : "F"}
        </span>
        <span>
          Você respondeu{" "}
          <strong>{item.userAnswer ? "Verdadeiro" : "Falso"}</strong>; a
          afirmação é <strong>{item.answer ? "verdadeira" : "falsa"}</strong>.
        </span>
      </p>
      <p className="text-muted-foreground">{item.explanation}</p>
      <div className="flex flex-wrap gap-x-5 text-[0.95rem]">
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4"
        >
          <ExternalLink className="size-4" aria-hidden /> Fonte oficial
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        {concept && (
          <Link
            href={conceptHref(concept.slug)}
            className="inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4"
          >
            <BookOpen className="size-4" aria-hidden /> {concept.term}
          </Link>
        )}
      </div>
    </li>
  );
}
