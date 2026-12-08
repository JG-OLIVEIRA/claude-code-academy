import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Ranking",
  description: "Ranking global: soma das melhores notas nas 4 trilhas.",
};

type Row = { rank_position: number; nickname: string; total_score: number };

export default function RankingPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Ranking</h1>
        <p className="text-muted-foreground">
          Pontuação = soma das melhores notas em cada trilha (máximo 40).
          Empates: vence quem fez as melhores rodadas em menos tempo e, depois,
          quem chegou à pontuação primeiro. Só aparece quem ativou o ranking no
          perfil.
        </p>
      </header>
      {isSupabaseConfigured() ? (
        <Suspense
          fallback={<p className="text-muted-foreground">Carregando…</p>}
        >
          <Leaderboard />
        </Suspense>
      ) : (
        <p role="status" className="rounded-xl border p-4 text-sm">
          O ranking não está disponível neste ambiente.
        </p>
      )}
    </div>
  );
}

async function Leaderboard() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const user = await getCurrentUser();
  const [{ data: rows, error }, mine] = await Promise.all([
    supabase.rpc("get_leaderboard", { p_limit: 50 }),
    user ? supabase.rpc("get_my_ranking") : Promise.resolve({ data: null }),
  ]);
  if (error) {
    console.error("[ranking]", error.message);
    return <p role="alert">Não foi possível carregar o ranking.</p>;
  }
  const leaderboard = (rows ?? []) as Row[];
  const me = ((mine.data ?? []) as Row[])[0];

  return (
    <div className="space-y-4">
      {user && (
        <p role="status" className="rounded-xl border p-4 text-sm">
          {me ? (
            <>
              Sua posição: <strong>{me.rank_position}º</strong> ({me.nickname},{" "}
              {me.total_score} pontos).
            </>
          ) : (
            <>
              Você não está no ranking.{" "}
              <Link
                href="/perfil"
                className="text-primary underline-offset-4 hover:underline"
              >
                Defina um apelido e ative o ranking no perfil
              </Link>
              .
            </>
          )}
        </p>
      )}
      {leaderboard.length === 0 ? (
        <p className="text-muted-foreground">
          Ninguém no ranking ainda. Seja o primeiro!
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <caption className="sr-only">
            Top {leaderboard.length} do ranking global
          </caption>
          <thead className="border-b text-muted-foreground">
            <tr>
              <th scope="col" className="py-2 pr-4">
                Posição
              </th>
              <th scope="col" className="py-2 pr-4">
                Apelido
              </th>
              <th scope="col" className="py-2 text-right">
                Pontos
              </th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((r) => (
              <tr
                key={r.rank_position}
                className={
                  me?.rank_position === r.rank_position
                    ? "border-b bg-primary/10 font-medium"
                    : "border-b"
                }
              >
                <td className="py-2 pr-4 tabular-nums">
                  {r.rank_position <= 3 ? (
                    <span className="inline-flex items-center gap-1">
                      <Trophy className="size-4 text-primary" aria-hidden />
                      {r.rank_position}º
                    </span>
                  ) : (
                    `${r.rank_position}º`
                  )}
                </td>
                <td className="py-2 pr-4">{r.nickname}</td>
                <td className="py-2 text-right tabular-nums">
                  {r.total_score}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
