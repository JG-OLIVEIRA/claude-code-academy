import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { TRACKS } from "@/lib/content/tracks";

// Illustration only: which oval is pencilled in on the sample sheet.
const SAMPLE_MARKS = [
  true,
  false,
  false,
  true,
  true,
  false,
  true,
  false,
  true,
  true,
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 sm:grid-cols-[1fr_auto]">
        <div className="space-y-6">
          <h1 className="type-wide text-[2.6rem] leading-[1.02] text-balance sm:text-6xl">
            Verdadeiro ou falso?
          </h1>
          <p className="max-w-[34ch] text-xl leading-snug">
            Descubra o que você já sabe sobre Claude Code e aprenda o resto
            errando.
          </p>
          <p className="max-w-[52ch] text-muted-foreground">
            10 afirmações por rodada, cerca de 5 minutos. Cada resposta mostra
            se você acertou, por quê, e o link para a documentação oficial.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/quiz/iniciante"
              className={buttonVariants({
                size: "lg",
                className: "h-12 px-6 text-base",
              })}
            >
              Jogar a trilha Iniciante
            </Link>
            <Link
              href="/trilhas"
              className="font-medium text-primary underline underline-offset-4"
            >
              Ver as 4 trilhas
            </Link>
          </div>
        </div>
        <SampleSheet />
      </section>

      <section aria-labelledby="como-funciona" className="space-y-4">
        <h2 id="como-funciona" className="text-2xl font-bold">
          Como funciona
        </h2>
        <dl className="divide-y divide-border border-y border-border">
          {[
            [
              "Correção na hora",
              "Depois de cada resposta, uma explicação curta e a fonte oficial.",
            ],
            [
              "Trilhas com desbloqueio",
              "Acerte 7 de 10 para liberar a próxima trilha.",
            ],
            [
              "Revisão de erros",
              "Entre com seu e-mail para salvar o progresso e revisar o que errou.",
            ],
          ].map(([term, text]) => (
            <div
              key={term}
              className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6"
            >
              <dt className="font-semibold">{term}</dt>
              <dd className="text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="trilhas" className="space-y-4">
        <h2 id="trilhas" className="text-2xl font-bold">
          4 trilhas, do negócio à arquitetura
        </h2>
        <ol className="divide-y divide-border border-y border-border">
          {TRACKS.map((t) => (
            <li key={t.slug} className="flex gap-5 py-5">
              <span className="bubble mt-1 text-lg" aria-hidden>
                {t.order}
              </span>
              <div className="space-y-1">
                <h3 className="text-lg font-bold">
                  {t.title}
                  <span className="sr-only">:</span>{" "}
                  <span className="font-sans font-normal text-muted-foreground [font-variation-settings:normal]">
                    {t.tagline}
                  </span>
                </h3>
                <p className="text-[0.95rem]">
                  Para {t.audience.toLowerCase()}.
                </p>
                <p className="text-[0.95rem] text-muted-foreground">
                  {t.topics.join(", ")}.
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/** A slice of an optical answer sheet, pencilled in as the page loads. */
function SampleSheet() {
  const half = SAMPLE_MARKS.length / 2;
  return (
    <div
      aria-hidden
      className="sample-sheet flex w-fit gap-4 rounded-sm border-2 border-ink bg-sheet py-5 pr-6 pl-3"
    >
      <div className="space-y-2.5">
        {Array.from({ length: half }, (_, i) => (
          <div key={i} className="flex h-7 items-center">
            <span className="h-2 w-3.5 bg-graphite" />
          </div>
        ))}
      </div>
      {[0, 1].map((col) => (
        <ol key={col} className="space-y-2.5">
          {SAMPLE_MARKS.slice(col * half, (col + 1) * half).map((isTrue, j) => {
            const i = col * half + j;
            return (
              <li
                key={i}
                className="flex h-7 items-center gap-1.5 text-lg"
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className="type-narrow w-6 text-right text-sm font-semibold text-ink tabular-nums">
                  {i + 1}
                </span>
                <span
                  className="bubble"
                  data-mark={isTrue ? "pencil" : undefined}
                >
                  V
                </span>
                <span
                  className="bubble"
                  data-mark={isTrue ? undefined : "pencil"}
                >
                  F
                </span>
              </li>
            );
          })}
        </ol>
      ))}
    </div>
  );
}
