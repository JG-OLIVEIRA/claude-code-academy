"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getActiveQuestions, getQuestionById } from "@/lib/content/loader";
import {
  TrackSlugSchema,
  toFeedback,
  toPublicQuestion,
  type AnswerFeedback,
  type PublicQuestion,
} from "@/lib/content/schema";
import { nextTrackOf, type TrackSlug } from "@/lib/content/tracks";
import { getAnswerHistory, getUserProgress } from "@/lib/db/progress";
import {
  decodeGuestToken,
  encodeGuestToken,
  type GuestAttempt,
} from "@/lib/quiz/guest-token";
import { ROUND_SIZE, sampleQuestionIds } from "@/lib/quiz/sampling";
import { buildWrongAnswers, type WrongAnswer } from "@/lib/quiz/results";
import {
  isBetterAttempt,
  isRoundComplete,
  scoreAnswers,
} from "@/lib/quiz/scoring";
import { isTrackUnlocked, unlocksNext } from "@/lib/quiz/unlock";
import { rateLimit } from "@/lib/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

// The answer key never leaves the server before the user commits to an
// answer: startAttempt returns only { id, statement } (prd.md §4.2).

export type AttemptRef =
  { kind: "user"; attemptId: string } | { kind: "guest"; token: string };

export type QuizError =
  | "invalid"
  | "locked"
  | "not_found"
  | "already_answered"
  | "incomplete"
  | "rate_limited"
  | "unavailable";

type Result<T> = ({ ok: true } & T) | { ok: false; error: QuizError };

export type { WrongAnswer };

export type FinishedAttempt = {
  /** DB id for signed-in users; null for guests (the client stores the result). */
  attemptId: string | null;
  track: TrackSlug;
  score: number;
  durationSeconds: number;
  unlockedNext: TrackSlug | null;
  wrong: WrongAnswer[];
};

const AttemptRefSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("user"), attemptId: z.uuid() }),
  z.object({ kind: z.literal("guest"), token: z.string().min(1).max(4096) }),
]);
const QuestionIdSchema = z.string().regex(/^(ini|int|ava|esp)-\d{3}$/);
const ABANDON_AFTER_MS = 24 * 60 * 60 * 1000;

async function clientKey(userId: string | undefined): Promise<string> {
  if (userId) return `u:${userId}`;
  const h = await headers();
  return `ip:${h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown"}`;
}

function logError(action: string, error: unknown) {
  console.error(`[quiz:${action}]`, error);
}

// ───────────────────────────── startAttempt ─────────────────────────────

export async function startAttempt(
  trackInput: TrackSlug,
): Promise<Result<{ ref: AttemptRef; questions: PublicQuestion[] }>> {
  const parsed = TrackSlugSchema.safeParse(trackInput);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const track = parsed.data;

  const user = await getCurrentUser();
  if (!rateLimit(`start:${await clientKey(user?.id)}`, 20, 60_000)) {
    return { ok: false, error: "rate_limited" };
  }

  const pool = getActiveQuestions(track);
  if (pool.length < ROUND_SIZE) return { ok: false, error: "unavailable" };

  if (!user) {
    // Guests: unlock is checked on the client (localStorage); their scores
    // never count for the ranking.
    const questionIds = sampleQuestionIds(pool.map((q) => q.id));
    const token = encodeGuestToken({
      v: 1,
      track,
      questionIds,
      answers: {},
      startedAt: Date.now(),
    });
    return {
      ok: true,
      ref: { kind: "guest", token },
      questions: questionIds.map((id) =>
        toPublicQuestion(getQuestionById(id)!),
      ),
    };
  }

  try {
    const admin = createSupabaseAdminClient();
    const progress = await getUserProgress(admin, user.id);
    if (!isTrackUnlocked(track, progress.bestScores, progress.extraUnlocked)) {
      return { ok: false, error: "locked" };
    }

    // Rounds left unfinished for 24h no longer count for anything.
    await admin
      .from("attempts")
      .update({ status: "abandoned" })
      .eq("user_id", user.id)
      .eq("status", "in_progress")
      .lt("started_at", new Date(Date.now() - ABANDON_AFTER_MS).toISOString());

    const history = await getAnswerHistory(admin, user.id, track);
    const questionIds = sampleQuestionIds(
      pool.map((q) => q.id),
      { seen: history.seen, wrong: history.wrong },
    );

    const { data, error } = await admin
      .from("attempts")
      .insert({ user_id: user.id, track, question_ids: questionIds })
      .select("id")
      .single();
    if (error) throw error;

    return {
      ok: true,
      ref: { kind: "user", attemptId: data.id },
      questions: questionIds.map((id) =>
        toPublicQuestion(getQuestionById(id)!),
      ),
    };
  } catch (error) {
    logError("startAttempt", error);
    return { ok: false, error: "unavailable" };
  }
}

// ───────────────────────────── submitAnswer ─────────────────────────────

export async function submitAnswer(
  refInput: AttemptRef,
  questionIdInput: string,
  answerInput: boolean,
): Promise<Result<{ feedback: AnswerFeedback; ref: AttemptRef }>> {
  const ref = AttemptRefSchema.safeParse(refInput);
  const questionId = QuestionIdSchema.safeParse(questionIdInput);
  const answer = z.boolean().safeParse(answerInput);
  if (!ref.success || !questionId.success || !answer.success) {
    return { ok: false, error: "invalid" };
  }

  const user = ref.data.kind === "user" ? await getCurrentUser() : null;
  if (!rateLimit(`answer:${await clientKey(user?.id)}`, 60, 60_000)) {
    return { ok: false, error: "rate_limited" };
  }

  const question = getQuestionById(questionId.data);
  if (!question) return { ok: false, error: "not_found" };

  if (ref.data.kind === "guest") {
    const attempt = decodeGuestToken(ref.data.token);
    if (!attempt) return { ok: false, error: "not_found" };
    if (!attempt.questionIds.includes(question.id))
      return { ok: false, error: "not_found" };
    if (question.id in attempt.answers)
      return { ok: false, error: "already_answered" };

    const next: GuestAttempt = {
      ...attempt,
      answers: { ...attempt.answers, [question.id]: answer.data },
    };
    return {
      ok: true,
      feedback: toFeedback(question, answer.data),
      ref: { kind: "guest", token: encodeGuestToken(next) },
    };
  }

  if (!user) return { ok: false, error: "not_found" };
  try {
    const admin = createSupabaseAdminClient();
    const { data: attempt, error } = await admin
      .from("attempts")
      .select("id, question_ids, status")
      .eq("id", ref.data.attemptId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw error;
    if (!attempt || attempt.status !== "in_progress")
      return { ok: false, error: "not_found" };
    if (!(attempt.question_ids as string[]).includes(question.id)) {
      return { ok: false, error: "not_found" };
    }

    const feedback = toFeedback(question, answer.data);
    const { error: insertError } = await admin.from("attempt_answers").insert({
      attempt_id: attempt.id,
      question_id: question.id,
      user_answer: answer.data,
      is_correct: feedback.correct,
    });
    if (insertError) {
      // 23505 = unique_violation on (attempt_id, question_id): answers are final.
      if (insertError.code === "23505")
        return { ok: false, error: "already_answered" };
      throw insertError;
    }
    return { ok: true, feedback, ref: ref.data };
  } catch (error) {
    logError("submitAnswer", error);
    return { ok: false, error: "unavailable" };
  }
}

// ───────────────────────────── finishAttempt ────────────────────────────

export async function finishAttempt(
  refInput: AttemptRef,
): Promise<Result<{ result: FinishedAttempt }>> {
  const ref = AttemptRefSchema.safeParse(refInput);
  if (!ref.success) return { ok: false, error: "invalid" };

  if (ref.data.kind === "guest") {
    const attempt = decodeGuestToken(ref.data.token);
    if (!attempt) return { ok: false, error: "not_found" };
    const answers = new Map(Object.entries(attempt.answers));
    if (!isRoundComplete(attempt.questionIds, [...answers.keys()])) {
      return { ok: false, error: "incomplete" };
    }
    const graded = attempt.questionIds.map((id) => ({
      questionId: id,
      correct: getQuestionById(id)?.answer === answers.get(id),
    }));
    const score = scoreAnswers(graded);
    return {
      ok: true,
      result: {
        attemptId: null,
        track: attempt.track,
        score,
        durationSeconds: Math.round((Date.now() - attempt.startedAt) / 1000),
        unlockedNext: unlocksNext(score) ? nextTrackOf(attempt.track) : null,
        wrong: buildWrongAnswers(attempt.questionIds, answers),
      },
    };
  }

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "not_found" };
  try {
    const admin = createSupabaseAdminClient();
    const result = await finishUserAttempt(admin, user.id, ref.data.attemptId);
    return result ? { ok: true, result } : { ok: false, error: "incomplete" };
  } catch (error) {
    logError("finishAttempt", error);
    return { ok: false, error: "unavailable" };
  }
}

type Admin = ReturnType<typeof createSupabaseAdminClient>;

async function finishUserAttempt(
  admin: Admin,
  userId: string,
  attemptId: string,
): Promise<FinishedAttempt | null> {
  const { data: attempt, error } = await admin
    .from("attempts")
    .select("id, track, question_ids, status, score, started_at, finished_at")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!attempt || attempt.status === "abandoned") return null;

  const { data: answerRows, error: answersError } = await admin
    .from("attempt_answers")
    .select("question_id, user_answer, is_correct")
    .eq("attempt_id", attempt.id);
  if (answersError) throw answersError;

  const questionIds = attempt.question_ids as string[];
  const answers = new Map(
    (answerRows ?? []).map((r) => [r.question_id, r.user_answer]),
  );
  if (!isRoundComplete(questionIds, [...answers.keys()])) return null;

  const track = TrackSlugSchema.parse(attempt.track);
  const score = scoreAnswers(
    (answerRows ?? []).map((r) => ({
      questionId: r.question_id,
      correct: r.is_correct,
    })),
  );

  let finishedAt = attempt.finished_at as string | null;
  if (attempt.status === "in_progress") {
    finishedAt = new Date().toISOString();
    // Conditional update: if two finish calls race, only one updates progress.
    const { data: updated, error: updateError } = await admin
      .from("attempts")
      .update({ status: "completed", score, finished_at: finishedAt })
      .eq("id", attempt.id)
      .eq("status", "in_progress")
      .select("id");
    if (updateError) throw updateError;
    const durationSeconds = Math.round(
      (Date.parse(finishedAt) - Date.parse(attempt.started_at)) / 1000,
    );
    if (updated && updated.length > 0) {
      await updateTrackProgress(
        admin,
        userId,
        track,
        score,
        durationSeconds,
        finishedAt,
      );
    }
  }

  const durationSeconds = Math.round(
    (Date.parse(finishedAt ?? attempt.started_at) -
      Date.parse(attempt.started_at)) /
      1000,
  );
  return {
    attemptId: attempt.id,
    track,
    score,
    durationSeconds,
    unlockedNext: unlocksNext(score) ? nextTrackOf(track) : null,
    wrong: buildWrongAnswers(questionIds, answers),
  };
}

async function updateTrackProgress(
  admin: Admin,
  userId: string,
  track: TrackSlug,
  score: number,
  durationSeconds: number,
  finishedAt: string,
) {
  const { data: current, error } = await admin
    .from("track_progress")
    .select("best_score, best_duration_seconds, best_achieved_at")
    .eq("user_id", userId)
    .eq("track", track)
    .maybeSingle();
  if (error) throw error;

  const hasBest = current !== null && current.best_achieved_at !== null;
  const best = hasBest
    ? {
        score: current.best_score,
        durationSeconds: current.best_duration_seconds,
      }
    : null;

  if (isBetterAttempt({ score, durationSeconds }, best)) {
    const improvedScore = !best || score > best.score;
    const { error: upsertError } = await admin.from("track_progress").upsert(
      {
        user_id: userId,
        track,
        best_score: score,
        best_duration_seconds: durationSeconds,
        // "Reached the score first" tie-break: only moves when the score rises.
        best_achieved_at: improvedScore
          ? finishedAt
          : current?.best_achieved_at,
        unlocked: true,
      },
      { onConflict: "user_id,track" },
    );
    if (upsertError) throw upsertError;
  }

  const next = nextTrackOf(track);
  if (next && unlocksNext(score)) {
    const { error: unlockError } = await admin
      .from("track_progress")
      .upsert(
        { user_id: userId, track: next, unlocked: true },
        { onConflict: "user_id,track" },
      );
    if (unlockError) throw unlockError;
  }
}
