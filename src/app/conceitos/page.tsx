import { ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { buttonVariants } from "@/components/ui/button";
import { CONCEPTS, type Concept } from "@/lib/content/concepts";
import { TRACKS, getTrack } from "@/lib/content/tracks";

export const metadata: Metadata = {
  title: "Conceitos",
  description:
    "Glossário de Claude Code por trilha: agentes, contexto, CLAUDE.md, permissões, MCP, skills, hooks, subagentes e mais, com o que o quiz cobra de cada um.",
};

const GROUPS = TRACKS.map((track) => ({
  track,
  concepts: CONCEPTS.filter((c) => c.tracks[0] === track.slug),
}));

export default function ConceitosPage() {
  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">Conceitos</h1>
        <p className="text-lg">
          Tudo o que o quiz cobra, explicado por trilha. Leia os conceitos de
          uma trilha antes de jogá-la, ou volte aqui pelo link que aparece
          depois de cada resposta.
        </p>
        <p className="text-muted-foreground">
          Cada conceito traz o que você precisa saber, os erros mais comuns e o
          link para a documentação oficial.
        </p>
      </header>

      <nav aria-labelledby="indice" className="border-y-2 border-ink py-5">
        <h2
          id="indice"
          className="type-narrow mb-4 text-sm tracking-wide uppercase"
        >
          Índice
        </h2>
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          {GROUPS.map(({ track, concepts }) => (
            <div key={track.slug}>
              <a
                href={`#trilha-${track.slug}`}
                className="font-semibold hover:underline"
              >
                {track.order}. {track.title}
              </a>
              <ul className="mt-1 space-y-0.5 text-[0.95rem]">
                {concepts.map((c) => (
                  <li key={c.slug}>
                    <a
                      href={`#${c.slug}`}
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      {c.term}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {GROUPS.map(({ track, concepts }) => (
        <section
          key={track.slug}
          id={`trilha-${track.slug}`}
          aria-labelledby={`trilha-${track.slug}-titulo`}
          className="scroll-mt-6"
        >
          <header className="flex items-start gap-4 border-b-2 border-ink pb-4">
            <span className="bubble mt-1 text-xl" aria-hidden>
              {track.order}
            </span>
            <div>
              <h2
                id={`trilha-${track.slug}-titulo`}
                className="text-2xl font-bold"
              >
                <span className="sr-only">Trilha {track.order}: </span>
                {track.title}
              </h2>
              <p className="text-muted-foreground">
                {track.tagline} · {track.audience}
              </p>
            </div>
          </header>
          <div className="divide-y divide-border">
            {concepts.map((c) => (
              <ConceptEntry key={c.slug} concept={c} />
            ))}
          </div>
        </section>
      ))}

      <footer className="flex flex-col items-start gap-3 border-t-2 border-ink pt-6">
        <p className="text-lg font-semibold">Pronto para testar?</p>
        <Link
          href="/trilhas"
          className={buttonVariants({ size: "lg", className: "h-11 px-4" })}
        >
          Escolher uma trilha <ArrowRight aria-hidden />
        </Link>
      </footer>
    </div>
  );
}

function ConceptEntry({ concept: c }: { concept: Concept }) {
  return (
    <article
      id={c.slug}
      aria-labelledby={`${c.slug}-titulo`}
      className="-mx-4 scroll-mt-6 space-y-4 rounded-sm px-4 py-8 target:bg-sheet"
    >
      <div className="space-y-2">
        <h3 id={`${c.slug}-titulo`} className="text-xl font-bold">
          {c.term}
        </h3>
        <p className="text-lg font-medium">
          <Rich text={c.summary} />
        </p>
        {c.tracks.length > 1 && (
          <p className="text-sm text-muted-foreground">
            Cai nas trilhas {c.tracks.map((t) => getTrack(t).title).join(", ")}.
          </p>
        )}
      </div>

      {c.body.map((paragraph, i) => (
        <p key={i}>
          <Rich text={paragraph} />
        </p>
      ))}

      {c.example && (
        <div className="rounded-sm border-l-4 border-ink bg-sheet px-4 py-3">
          <p className="type-narrow text-sm tracking-wide text-primary uppercase">
            Exemplo
          </p>
          <p className="mt-1">
            <Rich text={c.example} />
          </p>
        </div>
      )}

      <div>
        <h4 className="type-narrow text-sm tracking-wide uppercase">
          O que saber
        </h4>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-primary">
          {c.keyPoints.map((point, i) => (
            <li key={i}>
              <Rich text={point} />
            </li>
          ))}
        </ul>
      </div>

      {c.misconceptions && c.misconceptions.length > 0 && (
        <div>
          <h4 className="type-narrow text-sm tracking-wide uppercase">
            Não confunda
          </h4>
          <ul className="mt-2 space-y-3">
            {c.misconceptions.map((m, i) => (
              <li key={i} className="flex gap-3">
                <span className="bubble mt-1" data-mark="wrong" aria-hidden>
                  F
                </span>
                <p>
                  <span className="text-muted-foreground">
                    “<Rich text={m.claim} />”
                  </span>{" "}
                  <strong className="text-destructive">Falso.</strong>{" "}
                  <Rich text={m.truth} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.95rem]">
        <span className="text-muted-foreground">Na documentação:</span>
        {c.docs.map((d) => (
          <a
            key={d.url}
            href={d.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4"
          >
            <ExternalLink className="size-3.5" aria-hidden />
            {d.label}
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        ))}
      </p>
    </article>
  );
}

/** Renders `backtick` spans as inline code. */
function Rich({ text }: { text: string }) {
  return text.split("`").map((part, i) =>
    i % 2 === 1 ? (
      <code
        key={i}
        className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.9em]"
      >
        {part}
      </code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
