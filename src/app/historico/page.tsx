import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { getTrack, isTrackSlug } from "@/lib/content/tracks";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Histórico",
  robots: { index: false },
};

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export default function HistoricoPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Histórico</h1>
      <Suspense fallback={<p className="text-muted-foreground">Carregando…</p>}>
        <AttemptList />
      </Suspense>
    </div>
  );
}

async function AttemptList() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/historico");
  const supabase = await createSupabaseServerClient();
  const { data } = (await supabase
    ?.from("attempts")
    .select("id, track, score, status, started_at, finished_at")
    .eq("user_id", user.id)
    .eq("status", "completed")
    .order("finished_at", { ascending: false })
    .limit(100)) ?? { data: null };

  const attempts = (data ?? []).filter((a) => isTrackSlug(a.track));
  if (attempts.length === 0) {
    return (
      <div className="space-y-4 rounded-xl border p-6 text-center">
        <p>Você ainda não concluiu nenhuma rodada com esta conta.</p>
        <Link href="/trilhas" className={buttonVariants()}>
          Jogar agora
        </Link>
      </div>
    );
  }
  return (
    <ul className="divide-y rounded-xl border">
      {attempts.map((a) => (
        <li key={a.id}>
          <Link
            href={`/resultado/${a.id}`}
            className="flex items-center gap-3 p-4 hover:bg-muted focus-visible:bg-muted"
          >
            <span className="flex-1">
              <span className="font-medium">
                {getTrack(a.track as never).title}
              </span>
              <span className="block text-sm text-muted-foreground">
                {dateFormat.format(new Date(a.finished_at ?? a.started_at))}
              </span>
            </span>
            <Badge
              variant={(a.score ?? 0) >= 7 ? "default" : "secondary"}
              className="tabular-nums"
            >
              {a.score}/10
            </Badge>
          </Link>
        </li>
      ))}
    </ul>
  );
}
