import { BookOpen, CheckCircle2, ExternalLink, XCircle } from "lucide-react";
import Link from "next/link";
import { CONCEPTS, conceptHref } from "@/lib/content/concepts";
import type { AnswerFeedback } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

/** Result of one answer: color + icon + text (never color alone). */
export function FeedbackPanel({ feedback }: { feedback: AnswerFeedback }) {
  const concept = feedback.conceptSlug
    ? CONCEPTS.find((c) => c.slug === feedback.conceptSlug)
    : undefined;
  const Icon = feedback.correct ? CheckCircle2 : XCircle;
  return (
    <div
      data-testid="feedback"
      data-correct={feedback.correct}
      className={cn(
        "space-y-3 rounded-xl border-2 p-4",
        feedback.correct
          ? "border-success bg-success/10"
          : "border-destructive bg-destructive/10",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2 font-semibold",
          feedback.correct ? "text-success" : "text-destructive",
        )}
      >
        <Icon className="size-5" aria-hidden />
        {feedback.correct ? "Você acertou!" : "Resposta errada."}
        <span className="font-normal text-foreground">
          A afirmação é{" "}
          <strong>{feedback.answer ? "verdadeira" : "falsa"}</strong>.
        </span>
      </p>
      <p>{feedback.explanation}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <a
          href={feedback.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
        >
          <ExternalLink className="size-4" aria-hidden />
          Fonte oficial<span className="sr-only"> (abre em nova aba)</span>
        </a>
        {concept && (
          <Link
            href={conceptHref(concept.slug)}
            target="_blank"
            className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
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
