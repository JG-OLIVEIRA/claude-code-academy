export function QuizProgress({
  current,
  total,
  trackTitle,
}: {
  current: number;
  total: number;
  trackTitle: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>Trilha {trackTitle}</span>
        <span data-testid="progress-label">
          Pergunta {current} de {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Progresso da rodada"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={`Pergunta ${current} de ${total}`}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
