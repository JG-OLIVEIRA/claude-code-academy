"use client";

import { ArrowRight, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import {
  finishAttempt,
  startAttempt,
  submitAnswer,
  type AttemptRef,
  type QuizError,
} from "@/actions/quiz";
import { Button, buttonVariants } from "@/components/ui/button";
import { useGuestState } from "@/hooks/use-guest-state";
import { trackEvent } from "@/lib/analytics";
import type { AnswerFeedback, PublicQuestion } from "@/lib/content/schema";
import { TRACKS, previousTrackOf, type Track } from "@/lib/content/tracks";
import { saveGuestResult } from "@/lib/guest/storage";
import { UNLOCK_THRESHOLD, unlockedTracks } from "@/lib/quiz/unlock";
import { FeedbackPanel } from "./feedback-panel";
import { QuizProgress } from "./quiz-progress";

type Props = {
  track: Track;
  /** null while the session is still being resolved on the server. */
  isLoggedIn: boolean | null;
};

type Round = {
  ref: AttemptRef;
  questions: PublicQuestion[];
  index: number;
  feedback: AnswerFeedback | null;
  /** Per question: whether it was answered correctly; null until answered. */
  results: (boolean | null)[];
};

const ERROR_MESSAGES: Record<QuizError, string> = {
  invalid: "Algo deu errado com essa ação. Recarregue a página.",
  locked: "Esta trilha ainda está bloqueada para você.",
  not_found: "Esta rodada não é mais válida. Comece uma nova.",
  already_answered: "Essa pergunta já foi respondida.",
  incomplete: "Responda todas as perguntas antes de ver o resultado.",
  rate_limited: "Muitas ações em pouco tempo. Aguarde alguns segundos.",
  unavailable: "Serviço indisponível no momento. Tente novamente.",
};

export function QuizRunner({ track, isLoggedIn }: Props) {
  const router = useRouter();
  const guest = useGuestState();
  const [round, setRound] = useState<Round | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const questionRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const guestLocked =
    isLoggedIn === false &&
    guest !== null &&
    !unlockedTracks(guest.bestScores).has(track.slug);
  const ready = isLoggedIn !== null && (isLoggedIn || guest !== null);

  const start = () => {
    setError(null);
    startTransition(async () => {
      const res = await startAttempt(track.slug);
      if (!res.ok) {
        setError(ERROR_MESSAGES[res.error]);
        return;
      }
      trackEvent("quiz_started", {
        track: track.slug,
        guest: res.ref.kind === "guest",
      });
      setRound({
        ref: res.ref,
        questions: res.questions,
        index: 0,
        feedback: null,
        results: res.questions.map(() => null),
      });
    });
  };

  const answer = useCallback(
    (value: boolean) => {
      if (!round || round.feedback || pending) return;
      const question = round.questions[round.index];
      setError(null);
      startTransition(async () => {
        const res = await submitAnswer(round.ref, question.id, value);
        if (!res.ok) {
          setError(ERROR_MESSAGES[res.error]);
          return;
        }
        trackEvent("question_answered", {
          track: track.slug,
          questionId: question.id,
          correct: res.feedback.correct,
        });
        setRound({
          ...round,
          ref: res.ref,
          feedback: res.feedback,
          results: round.results.map((r, i) =>
            i === round.index ? res.feedback.correct : r,
          ),
        });
      });
    },
    [round, pending, track.slug],
  );

  const finish = useCallback(() => {
    if (!round) return;
    startTransition(async () => {
      const res = await finishAttempt(round.ref);
      if (!res.ok) {
        setError(ERROR_MESSAGES[res.error]);
        return;
      }
      const { result } = res;
      const isGuest = result.attemptId === null;
      trackEvent("quiz_completed", {
        track: track.slug,
        score: result.score,
        guest: isGuest,
      });
      if (result.unlockedNext)
        trackEvent("track_unlocked", { track: result.unlockedNext });

      let id = result.attemptId;
      if (isGuest) {
        id = crypto.randomUUID();
        saveGuestResult({
          id,
          track: result.track,
          score: result.score,
          durationSeconds: result.durationSeconds,
          finishedAt: new Date().toISOString(),
          wrong: result.wrong,
        });
      }
      router.push(`/resultado/${id}`);
    });
  }, [round, router, track.slug]);

  const next = useCallback(() => {
    if (!round?.feedback || pending) return;
    if (round.index === round.questions.length - 1) {
      finish();
      return;
    }
    setRound({ ...round, index: round.index + 1, feedback: null });
  }, [round, pending, finish]);

  // Focus management: question heading on each new question, "Próxima" after feedback.
  // Runs again when `pending` clears, since a disabled button can't take focus.
  const hasRound = round !== null;
  const roundIndex = round?.index;
  const hasFeedback = round?.feedback != null;
  useEffect(() => {
    if (!hasRound || pending) return;
    if (hasFeedback) nextRef.current?.focus();
    else questionRef.current?.focus();
  }, [hasRound, roundIndex, hasFeedback, pending]);

  // Keyboard: V/← = Verdadeiro, F/→ = Falso, Enter = próxima.
  useEffect(() => {
    if (!round) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
        return;
      const key = e.key.toLowerCase();
      if (!round.feedback) {
        if (key === "v" || key === "arrowleft") {
          e.preventDefault();
          answer(true);
        } else if (key === "f" || key === "arrowright") {
          e.preventDefault();
          answer(false);
        }
      } else if (
        key === "enter" &&
        target?.tagName !== "BUTTON" &&
        target?.tagName !== "A"
      ) {
        // Enter on a focused button/link already activates it natively.
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [round, answer, next]);

  if (!round) {
    const previous = previousTrackOf(track.slug);
    const previousTitle = TRACKS.find((t) => t.slug === previous)?.title;
    return (
      <section className="space-y-6" aria-labelledby="quiz-title">
        <header className="space-y-2">
          <p className="flex items-center gap-2 text-[0.95rem] text-muted-foreground">
            <span className="bubble text-base" data-mark="pencil" aria-hidden>
              {track.order}
            </span>
            Trilha {track.order} de 4
          </p>
          <h1
            id="quiz-title"
            className="type-wide text-4xl text-balance sm:text-5xl"
          >
            {track.title}
          </h1>
          <p className="text-xl">{track.tagline}</p>
          <p className="max-w-[60ch] text-muted-foreground">
            10 afirmações sorteadas. Responda Verdadeiro ou Falso; a resposta é
            definitiva após o clique. Use as teclas{" "}
            <kbd className="rounded-sm border border-ink px-1.5 text-foreground">
              V
            </kbd>{" "}
            e{" "}
            <kbd className="rounded-sm border border-ink px-1.5 text-foreground">
              F
            </kbd>{" "}
            (ou ← e →) e{" "}
            <kbd className="rounded-sm border border-ink px-1.5 text-foreground">
              Enter
            </kbd>{" "}
            para avançar.
          </p>
        </header>
        {guestLocked ? (
          <div
            className="flex items-start gap-3 rounded-sm border-2 border-ink bg-sheet p-4"
            role="status"
          >
            <Lock className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div className="space-y-3">
              <p>
                Trilha bloqueada. Faça pelo menos {UNLOCK_THRESHOLD}/10 na
                trilha {previousTitle} para liberar.
              </p>
              <Link
                href="/trilhas"
                className={buttonVariants({ variant: "outline" })}
              >
                Ver trilhas
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {isLoggedIn === false && (
              <p className="text-sm text-muted-foreground">
                Jogando como convidado: seu progresso fica salvo só neste
                navegador.
              </p>
            )}
            <Button
              onClick={start}
              disabled={!ready || pending}
              className="h-12 px-6 text-base"
              size="lg"
            >
              {pending ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : null}
              Começar rodada
            </Button>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </section>
    );
  }

  const question = round.questions[round.index];
  const isLast = round.index === round.questions.length - 1;

  return (
    <section className="space-y-6" aria-labelledby="statement">
      <QuizProgress
        current={round.index + 1}
        results={round.results}
        trackTitle={track.title}
      />

      <h1
        id="statement"
        ref={questionRef}
        tabIndex={-1}
        className="min-h-28 font-sans text-2xl leading-snug font-semibold text-pretty outline-none [font-variation-settings:normal] sm:text-[1.75rem]"
        data-testid="statement"
        data-question-id={question.id}
      >
        {question.statement}
      </h1>

      <div
        className="grid gap-3 sm:grid-cols-2"
        role="group"
        aria-label="Sua resposta"
      >
        <AnswerButton
          label="Verdadeiro"
          letter="V"
          keys="V ArrowLeft"
          disabled={round.feedback !== null || pending}
          chosen={
            round.feedback
              ? round.feedback.correct === round.feedback.answer
              : undefined
          }
          onClick={() => answer(true)}
        />
        <AnswerButton
          label="Falso"
          letter="F"
          keys="F ArrowRight"
          disabled={round.feedback !== null || pending}
          chosen={
            round.feedback
              ? round.feedback.correct !== round.feedback.answer
              : undefined
          }
          onClick={() => answer(false)}
        />
      </div>

      <div aria-live="polite" aria-atomic="true">
        {round.feedback && <FeedbackPanel feedback={round.feedback} />}
      </div>

      {round.feedback && (
        <Button
          ref={nextRef}
          onClick={next}
          disabled={pending}
          size="lg"
          className="h-12 w-full text-base"
        >
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {isLast ? "Ver resultado" : "Próxima"}
          <ArrowRight aria-hidden />
        </Button>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}

function AnswerButton({
  label,
  letter,
  keys,
  disabled,
  chosen,
  onClick,
}: {
  label: string;
  letter: string;
  /** aria-keyshortcuts value. */
  keys: string;
  disabled: boolean;
  /** Whether this was the user's choice (known only after feedback). */
  chosen: boolean | undefined;
  onClick: () => void;
}) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={chosen}
      aria-keyshortcuts={keys}
      className="h-20 justify-start gap-4 rounded-md border-2 border-ink bg-background px-4 text-xl font-semibold text-foreground hover:border-graphite hover:bg-sheet aria-pressed:border-graphite aria-pressed:opacity-100 sm:h-24 sm:px-6 dark:border-ink dark:bg-background"
    >
      <span
        className="bubble text-2xl font-bold"
        data-mark={chosen ? "pencil" : undefined}
        aria-hidden
      >
        {letter}
      </span>
      <span className="type-wide text-lg sm:text-xl">{label}</span>
      {chosen && (
        <span
          className="ml-auto text-sm font-normal text-muted-foreground"
          aria-hidden
        >
          sua marcação
        </span>
      )}
    </Button>
  );
}
