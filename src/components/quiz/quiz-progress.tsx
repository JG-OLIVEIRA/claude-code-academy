import { Check, X } from "lucide-react";

/**
 * Round progress drawn as one row of an answer sheet: one oval per question,
 * marked ✓/✗ once answered. Shape and icon carry the result, not color alone.
 */
export function QuizProgress({
  current,
  results,
  trackTitle,
}: {
  /** 1-based number of the question on screen. */
  current: number;
  /** One entry per question: true/false once answered, null before. */
  results: (boolean | null)[];
  trackTitle: string;
}) {
  const total = results.length;
  const correct = results.filter((r) => r === true).length;
  const answered = results.filter((r) => r !== null).length;
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-4 text-[0.95rem]">
        <span className="font-semibold">Trilha {trackTitle}</span>
        <span data-testid="progress-label" className="text-muted-foreground">
          Pergunta {current} de {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Progresso da rodada"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={`Pergunta ${current} de ${total}, ${correct} de ${answered} certas até agora`}
        className="grid grid-cols-10 gap-1 rounded-sm border-2 border-ink bg-sheet px-2 py-2 sm:gap-2 sm:px-3"
      >
        {results.map((r, i) => {
          const isCurrent = i + 1 === current && r === null;
          return (
            <span
              key={i}
              className="flex flex-col items-center gap-1"
              aria-hidden
            >
              <span
                className={
                  "type-narrow text-xs tabular-nums " +
                  (isCurrent ? "font-bold text-foreground" : "text-ink")
                }
              >
                {i + 1}
              </span>
              <span
                className={
                  "bubble w-full max-w-9 text-sm " +
                  (isCurrent ? "border-[2.5px] border-graphite" : "") +
                  (r === null && !isCurrent && i + 1 > current
                    ? " opacity-60"
                    : "")
                }
                data-mark={r === null ? undefined : r ? "right" : "wrong"}
              >
                {r === true && <Check className="size-3.5" strokeWidth={3} />}
                {r === false && <X className="size-3.5" strokeWidth={3} />}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
