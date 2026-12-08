import "server-only";

import { getQuestionById } from "@/lib/content/loader";
import {
  toFeedback,
  toPublicQuestion,
  type AnswerFeedback,
  type PublicQuestion,
} from "@/lib/content/schema";

export type WrongAnswer = PublicQuestion &
  AnswerFeedback & { userAnswer: boolean };

/** Wrong answers of a round, in question order, with full feedback (safe: already answered). */
export function buildWrongAnswers(
  questionIds: readonly string[],
  answers: ReadonlyMap<string, boolean>,
): WrongAnswer[] {
  return questionIds.flatMap((id) => {
    const q = getQuestionById(id);
    const userAnswer = answers.get(id);
    if (!q || userAnswer === undefined || q.answer === userAnswer) return [];
    return [
      { ...toPublicQuestion(q), ...toFeedback(q, userAnswer), userAnswer },
    ];
  });
}
