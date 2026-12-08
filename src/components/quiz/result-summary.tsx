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
      <header className="space-y-3 text-center">
        <p className="text-sm text-muted-foreground">
          Trilha {trackInfo.title}
        </p>
        <h1 className="text-2xl font-bold tracking-tight">{band.label}</h1>
        <p className="text-6xl font-bold tabular-nums" data-testid="score">
          {score}
          <span className="text-2xl text-muted-foreground">/10</span>
        </p>
        <p className="text-sm text-muted-foreground">
          Tempo: {formatDuration(durationSeconds)}
        </p>
      </header>

      {next && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-success bg-success/10 p-4 text-center font-medium"
          data-testid="unlocked"
        >
          <PartyPopper className="size-5 shrink-0" aria-hidden />
          Trilha {next.title} desbloqueada!
        </p>
      )}

      {isGuest && (
        <div className="space-y-3 rounded-xl border p-4">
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

      <nav
        aria-label="Próximos passos"
        className="flex flex-wrap justify-center gap-3"
      >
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
          <h2 id="erros" className="text-lg font-semibold">
            O que você errou ({wrong.length})
          </h2>
          <ul className="space-y-3">
            {wrong.map((w) => (
              <WrongItem key={w.questionId} item={w} />
            ))}
          </ul>
        </section>
      ) : (
        <p className="text-center text-muted-foreground">
          Nenhum erro nesta rodada. 🎯
        </p>
      )}
    </div>
  );
}

export function WrongItem({ item }: { item: Wrong }) {
  const concept = item.conceptSlug
    ? CONCEPTS.find((c) => c.slug === item.conceptSlug)
    : undefined;
  return (
    <li className="space-y-2 rounded-xl border p-4">
      <p className="font-medium">{item.statement}</p>
      <p className="text-sm">
        Você respondeu{" "}
        <strong>{item.userAnswer ? "Verdadeiro" : "Falso"}</strong> — a
        afirmação é <strong>{item.answer ? "verdadeira" : "falsa"}</strong>.
      </p>
      <p className="text-sm text-muted-foreground">{item.explanation}</p>
      <div className="flex flex-wrap gap-x-4 text-sm">
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          <ExternalLink className="size-4" aria-hidden /> Fonte oficial
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        {concept && (
          <Link
            href={conceptHref(concept.slug)}
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            <BookOpen className="size-4" aria-hidden /> {concept.term}
          </Link>
        )}
      </div>
    </li>
  );
}
