import type { Metadata } from "next";
import { Suspense } from "react";
import { GuestResultView } from "@/components/quiz/guest-result-view";
import { ResultSummary } from "@/components/quiz/result-summary";
import { getCurrentUser } from "@/lib/auth";
import { isTrackSlug, nextTrackOf } from "@/lib/content/tracks";
import { buildWrongAnswers } from "@/lib/quiz/results";
import { unlocksNext } from "@/lib/quiz/unlock";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Resultado",
  robots: { index: false },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ResultPage({
  params,
}: PageProps<"/resultado/[attemptId]">) {
  return (
    <Suspense
      fallback={<p className="text-muted-foreground">Carregando resultado…</p>}
    >
      <ResultLoader params={params} />
    </Suspense>
  );
}

async function ResultLoader({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const user = UUID.test(attemptId) ? await getCurrentUser() : null;
  const supabase = user ? await createSupabaseServerClient() : null;

  if (user && supabase) {
    // RLS: only the owner can read the attempt and its answers.
    const { data: attempt } = await supabase
      .from("attempts")
      .select(
        "id, track, question_ids, status, score, started_at, finished_at, attempt_answers(question_id, user_answer)",
      )
      .eq("id", attemptId)
      .maybeSingle();

    if (
      attempt &&
      attempt.status === "completed" &&
      isTrackSlug(attempt.track)
    ) {
      const answers = new Map<string, boolean>(
        (attempt.attempt_answers ?? []).map(
          (a: { question_id: string; user_answer: boolean }) => [
            a.question_id,
            a.user_answer,
          ],
        ),
      );
      const score = attempt.score ?? 0;
      return (
        <ResultSummary
          isGuest={false}
          track={attempt.track}
          score={score}
          durationSeconds={Math.round(
            (Date.parse(attempt.finished_at ?? attempt.started_at) -
              Date.parse(attempt.started_at)) /
              1000,
          )}
          unlockedNext={unlocksNext(score) ? nextTrackOf(attempt.track) : null}
          wrong={buildWrongAnswers(attempt.question_ids, answers)}
        />
      );
    }
  }

  // Guest results live only in this browser's localStorage.
  return <GuestResultView id={attemptId} isLoggedIn={user !== null} />;
}
