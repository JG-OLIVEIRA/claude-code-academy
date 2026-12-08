import { z } from "zod";
import { TRACK_SLUGS } from "./tracks";

export const TrackSlugSchema = z.enum(TRACK_SLUGS);

export const QuestionSchema = z.object({
  id: z.string().regex(/^(ini|int|ava|esp)-\d{3}$/), // stable; never reuse
  track: TrackSlugSchema,
  topic: z.string().min(1),
  statement: z.string().min(10).max(200),
  answer: z.boolean(),
  explanation: z.string().min(20).max(400),
  sourceUrl: z.url(),
  conceptSlug: z.string().optional(),
  verifiedAt: z.iso.date(), // YYYY-MM-DD
  active: z.boolean().default(true),
});

export type Question = z.infer<typeof QuestionSchema>;

export const QuestionFileSchema = z.array(QuestionSchema);

/** What the client is allowed to see before answering. */
export type PublicQuestion = Pick<Question, "id" | "statement">;

/** What the client receives after answering. */
export type AnswerFeedback = {
  questionId: string;
  correct: boolean;
  answer: boolean;
  explanation: string;
  sourceUrl: string;
  conceptSlug?: string;
};

export function toPublicQuestion(q: Question): PublicQuestion {
  return { id: q.id, statement: q.statement };
}

export function toFeedback(q: Question, userAnswer: boolean): AnswerFeedback {
  return {
    questionId: q.id,
    correct: q.answer === userAnswer,
    answer: q.answer,
    explanation: q.explanation,
    sourceUrl: q.sourceUrl,
    conceptSlug: q.conceptSlug,
  };
}
