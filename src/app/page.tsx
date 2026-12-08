import { ArrowRight, BookOpen, CheckCircle2, Route } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { TRACKS } from "@/lib/content/tracks";

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="space-y-5">
        <p className="text-sm font-medium text-primary">
          Quiz de Verdadeiro ou Falso
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Descubra o que você já sabe sobre Claude Code — e aprenda o resto
          errando.
        </h1>
        <p className="text-lg text-muted-foreground">
          10 afirmações por rodada, cerca de 5 minutos. Cada resposta mostra se
          você acertou, por quê, e o link para a documentação oficial.
        </p>
        <Link
          href="/trilhas"
          className={buttonVariants({
            size: "lg",
            className: "h-12 px-5 text-base",
          })}
        >
          Começar
          <ArrowRight aria-hidden />
        </Link>
      </section>

      <section
        aria-labelledby="como-funciona"
        className="grid gap-4 sm:grid-cols-3"
      >
        <h2 id="como-funciona" className="sr-only">
          Como funciona
        </h2>
        {[
          {
            icon: CheckCircle2,
            title: "Feedback na hora",
            text: "Explicação curta e fonte oficial após cada resposta.",
          },
          {
            icon: Route,
            title: "Trilhas com desbloqueio",
            text: "Acerte 7 de 10 para liberar a próxima trilha.",
          },
          {
            icon: BookOpen,
            title: "Revisão de erros",
            text: "Entre com seu e-mail para salvar progresso e revisar o que errou.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-xl border p-4">
            <Icon className="mb-2 size-5 text-primary" aria-hidden />
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="trilhas" className="space-y-4">
        <h2 id="trilhas" className="text-xl font-semibold">
          4 trilhas, do negócio à arquitetura
        </h2>
        <ol className="space-y-3">
          {TRACKS.map((t) => (
            <li key={t.slug} className="flex gap-4 rounded-xl border p-4">
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground"
                aria-hidden
              >
                {t.order}
              </span>
              <div>
                <p className="font-semibold">
                  {t.title} — <span className="font-normal">{t.tagline}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Para: {t.audience} · {t.topics.join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
