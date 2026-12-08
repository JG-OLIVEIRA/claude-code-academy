import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ReviewOpened } from "@/components/site/review-opened";
import { WrongItem } from "@/components/quiz/result-summary";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { getQuestionById } from "@/lib/content/loader";
import { toFeedback, toPublicQuestion } from "@/lib/content/schema";
import { TRACKS } from "@/lib/content/tracks";
import { getAnswerHistory } from "@/lib/db/progress";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Revisão de erros",
  robots: { index: false },
};

export default function RevisaoPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Revisão de erros</h1>
        <p className="text-muted-foreground">
          Afirmações que você errou da última vez que respondeu. Quando acertar
          numa próxima rodada, elas saem daqui.
        </p>
      </header>
      <Suspense fallback={<p className="text-muted-foreground">Carregando…</p>}>
        <ReviewList />
      </Suspense>
    </div>
  );
}

async function ReviewList() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/revisao");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { wrong } = await getAnswerHistory(supabase, user.id);
  const items = [...wrong].flatMap((id) => {
    const q = getQuestionById(id);
    // Latest answer was wrong, so the user's answer was the opposite of the key.
    return q
      ? [
          {
            ...toPublicQuestion(q),
            ...toFeedback(q, !q.answer),
            userAnswer: !q.answer,
            track: q.track,
          },
        ]
      : [];
  });

  return (
    <>
      <ReviewOpened />
      {items.length === 0 ? (
        <div className="space-y-4 rounded-xl border p-6 text-center">
          <p>Nada para revisar por enquanto. 🎉</p>
          <Link href="/trilhas" className={buttonVariants()}>
            Jogar uma rodada
          </Link>
        </div>
      ) : (
        TRACKS.filter((t) => items.some((i) => i.track === t.slug)).map((t) => (
          <section
            key={t.slug}
            aria-labelledby={`rev-${t.slug}`}
            className="space-y-3"
          >
            <h2 id={`rev-${t.slug}`} className="text-lg font-semibold">
              {t.title} ({items.filter((i) => i.track === t.slug).length})
            </h2>
            <ul className="space-y-3">
              {items
                .filter((i) => i.track === t.slug)
                .map((i) => (
                  <WrongItem key={i.questionId} item={i} />
                ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
