import { BookOpen, Check, ExternalLink, X } from "lucide-react";
import Link from "next/link";
import { CONCEPTS, conceptHref } from "@/lib/content/concepts";
import type { AnswerFeedback } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

/** Result of one answer: color + icon + text (never color alone). */
export function FeedbackPanel({ feedback }: { feedback: AnswerFeedback }) {
  const concept = feedback.conceptSlug
    ? CONCEPTS.find((c) => c.slug === feedback.conceptSlug)
    : undefined;
  const Icon = feedback.correct ? Check : X;
  return (
    <div
      data-testid="feedback"
      data-correct={feedback.correct}
      className={cn(
        "grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 rounded-sm border-l-[6px] bg-sheet py-4 pr-4 pl-4",
        feedback.correct ? "border-success" : "border-destructive",
      )}
    >
      <span
        className="bubble row-span-3 text-2xl"
        data-mark={feedback.correct ? "right" : "wrong"}
        aria-hidden
      >
        <Icon className="size-5" strokeWidth={3} />
      </span>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span
          className={cn(
            "type-wide text-lg",
            feedback.correct ? "text-success" : "text-destructive",
          )}
        >
          {feedback.correct ? "Você acertou." : "Resposta errada."}
        </span>
        <span>
          A afirmação é{" "}
          <strong>{feedback.answer ? "verdadeira" : "falsa"}</strong>.
        </span>
      </p>
      <p>{feedback.explanation}</p>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem]">
        <a
          href={feedback.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4"
        >
          <ExternalLink className="size-4" aria-hidden />
          Fonte oficial<span className="sr-only"> (abre em nova aba)</span>
        </a>
        {concept && (
          <Link
            href={conceptHref(concept.slug)}
            target="_blank"
            className="inline-flex items-center gap-1.5 font-medium text-primary underline underline-offset-4"
          >
            <BookOpen className="size-4" aria-hidden />
            Conceito: {concept.term}
            <span className="sr-only"> (abre em nova aba)</span>
          </Link>
        )}
      </div>
    </div>
  );
}
