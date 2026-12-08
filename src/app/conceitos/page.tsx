import type { Metadata } from "next";
import { CONCEPTS } from "@/lib/content/concepts";

export const metadata: Metadata = {
  title: "Conceitos",
  description:
    "Glossário de Claude Code: agentes, contexto, CLAUDE.md, MCP, skills, hooks, subagentes e mais.",
};

export default function ConceitosPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Conceitos</h1>
        <p className="text-muted-foreground">
          Os termos que aparecem no quiz, explicados em poucas linhas.
        </p>
      </header>
      <nav
        aria-label="Índice de conceitos"
        className="flex flex-wrap gap-2 text-sm"
      >
        {CONCEPTS.map((c) => (
          <a
            key={c.slug}
            href={`#${c.slug}`}
            className="rounded-full border px-3 py-1 hover:bg-muted"
          >
            {c.term}
          </a>
        ))}
      </nav>
      <dl className="space-y-4">
        {CONCEPTS.map((c) => (
          <div
            key={c.slug}
            id={c.slug}
            className="scroll-mt-6 rounded-xl border p-4 target:border-primary target:ring-2 target:ring-primary/30"
          >
            <dt className="font-semibold">{c.term}</dt>
            <dd className="mt-1 text-muted-foreground">{c.description}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
