import { ROUND_SIZE } from "./sampling";

export type ResultBand = {
  min: number;
  max: number;
  label: string;
};

/** prd.md §3.3 */
export const RESULT_BANDS: readonly ResultBand[] = [
  { min: 0, max: 4, label: "Continue estudando" },
  { min: 5, max: 6, label: "Quase lá" },
  { min: 7, max: 8, label: "Mandou bem" },
  { min: 9, max: 10, label: "Domina o assunto" },
];

export function resultBand(score: number): ResultBand {
  const band = RESULT_BANDS.find((b) => score >= b.min && score <= b.max);
  if (!band) throw new RangeError(`Score out of range: ${score}`);
  return band;
}

export type GradedAnswer = { questionId: string; correct: boolean };

/** 1 point per correct answer. */
export function scoreAnswers(answers: readonly GradedAnswer[]): number {
  return answers.filter((a) => a.correct).length;
}

/** A round is complete when every sampled question has exactly one answer. */
export function isRoundComplete(
  questionIds: readonly string[],
  answeredIds: readonly string[],
): boolean {
  const answered = new Set(answeredIds);
  return (
    questionIds.length === ROUND_SIZE &&
    questionIds.every((id) => answered.has(id))
  );
}

/**
 * Whether a new attempt beats the stored best: higher score wins; on a tie,
 * the shorter duration wins (ranking tie-break, prd.md §3.3).
 */
export function isBetterAttempt(
  candidate: { score: number; durationSeconds: number },
  best: { score: number; durationSeconds: number | null } | null,
): boolean {
  if (!best) return true;
  if (candidate.score !== best.score) return candidate.score > best.score;
  return (
    best.durationSeconds === null ||
    candidate.durationSeconds < best.durationSeconds
  );
}
