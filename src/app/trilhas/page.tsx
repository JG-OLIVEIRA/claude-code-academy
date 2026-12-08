import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackList } from "@/components/quiz/track-list";
import { getCurrentUser } from "@/lib/auth";
import { getUserProgress } from "@/lib/db/progress";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Trilhas",
  description:
    "Escolha uma trilha: Iniciante, Intermediário, Avançado ou Especialista.",
};

export default function TrilhasPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">
          Escolha uma trilha
        </h1>
        <p className="text-muted-foreground">
          A trilha Iniciante está sempre liberada. Acerte pelo menos 7 de 10
          para desbloquear a próxima.
        </p>
      </header>
      <Suspense fallback={<TrackList progress={null} pending />}>
        <TrackListWithProgress />
      </Suspense>
    </div>
  );
}

async function TrackListWithProgress() {
  const user = await getCurrentUser();
  if (!user) return <TrackList progress={null} />;
  const supabase = await createSupabaseServerClient();
  const progress = supabase ? await getUserProgress(supabase, user.id) : null;
  return (
    <TrackList
      progress={
        progress && {
          bestScores: progress.bestScores,
          extraUnlocked: progress.extraUnlocked,
        }
      }
    />
  );
}
