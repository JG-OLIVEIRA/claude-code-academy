import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "@/actions/auth";
import {
  DeleteAccountForm,
  ProfileForm,
} from "@/components/site/profile-forms";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Perfil", robots: { index: false } };

export default function PerfilPage() {
  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold tracking-tight">Perfil</h1>
      <Suspense fallback={<p className="text-muted-foreground">Carregando…</p>}>
        <Profile />
      </Suspense>
    </div>
  );
}

async function Profile() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/perfil");
  const supabase = await createSupabaseServerClient();
  const { data: profile } = (await supabase
    ?.from("profiles")
    .select("nickname, show_in_ranking")
    .eq("id", user.id)
    .maybeSingle()) ?? { data: null };

  return (
    <>
      <section aria-labelledby="dados" className="space-y-4">
        <h2 id="dados" className="text-lg font-semibold">
          Seus dados
        </h2>
        <p className="text-sm text-muted-foreground">
          Conectado como{" "}
          <strong className="text-foreground">{user.email}</strong>. Seu e-mail
          nunca aparece no ranking.
        </p>
        <ProfileForm
          nickname={profile?.nickname ?? ""}
          showInRanking={profile?.show_in_ranking ?? false}
        />
      </section>

      <form action={signOut}>
        <Button type="submit" variant="outline" className="h-11 px-4">
          Sair
        </Button>
      </form>

      <section
        aria-labelledby="excluir"
        className="space-y-3 rounded-xl border border-destructive/50 p-4"
      >
        <h2 id="excluir" className="text-lg font-semibold">
          Excluir conta
        </h2>
        <p className="text-sm text-muted-foreground">
          Apaga definitivamente seu e-mail, apelido, tentativas e progresso. Não
          dá para desfazer.
        </p>
        <DeleteAccountForm />
      </section>
    </>
  );
}
