import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/site/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Entrar</h1>
        <p className="text-muted-foreground">
          Enviamos um link de acesso para o seu e-mail — sem senha. Com uma
          conta você salva o progresso, revisa erros e pode entrar no ranking.
        </p>
      </header>
      {isSupabaseConfigured() ? (
        <Suspense fallback={<LoginForm next={undefined} linkError={false} />}>
          <LoginWithParams searchParams={searchParams} />
        </Suspense>
      ) : (
        <p role="status" className="rounded-xl border p-4 text-sm">
          O login não está configurado neste ambiente. Você pode jogar como
          convidado.
        </p>
      )}
    </div>
  );
}

async function LoginWithParams({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  return <LoginForm next={next} linkError={params.erro === "link"} />;
}
