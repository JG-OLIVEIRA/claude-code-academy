// Client-safe track metadata. Never put question data here.

export const TRACK_SLUGS = [
  "iniciante",
  "intermediario",
  "avancado",
  "especialista",
] as const;
export type TrackSlug = (typeof TRACK_SLUGS)[number];

export type Track = {
  slug: TrackSlug;
  order: number;
  idPrefix: "ini" | "int" | "ava" | "esp";
  title: string;
  tagline: string;
  audience: string;
  topics: string[];
};

export const TRACKS: readonly Track[] = [
  {
    slug: "iniciante",
    order: 1,
    idPrefix: "ini",
    title: "Iniciante",
    tagline: "O que é e para que serve",
    audience: "Negócios e curiosos",
    topics: [
      "Agentes",
      "Onde roda",
      "LLM e tokens",
      "Custos e casos de uso",
      "Segurança",
      "Mitos",
    ],
  },
  {
    slug: "intermediario",
    order: 2,
    idPrefix: "int",
    title: "Intermediário",
    tagline: "Uso no dia a dia",
    audience: "Devs começando",
    topics: [
      "Contexto",
      "CLAUDE.md",
      "Permissões e plan mode",
      "Slash commands",
      "Checkpoints e git",
    ],
  },
  {
    slug: "avancado",
    order: 3,
    idPrefix: "ava",
    title: "Avançado",
    tagline: "Estendendo o Claude Code",
    audience: "Devs experientes",
    topics: ["Subagentes", "MCP", "Skills", "Hooks", "Plugins e settings.json"],
  },
  {
    slug: "especialista",
    order: 4,
    idPrefix: "esp",
    title: "Especialista",
    tagline: "Automação e arquitetura",
    audience: "Engenharia de plataforma",
    topics: [
      "Headless e CI",
      "Agent SDK",
      "Worktrees",
      "Contexto e prompt caching",
      "Segurança em escala",
    ],
  },
];

export function isTrackSlug(value: unknown): value is TrackSlug {
  return (
    typeof value === "string" &&
    (TRACK_SLUGS as readonly string[]).includes(value)
  );
}

export function getTrack(slug: TrackSlug): Track {
  const track = TRACKS.find((t) => t.slug === slug);
  if (!track) throw new Error(`Unknown track: ${slug}`);
  return track;
}

export function nextTrackOf(slug: TrackSlug): TrackSlug | null {
  const i = TRACK_SLUGS.indexOf(slug);
  return TRACK_SLUGS[i + 1] ?? null;
}

export function previousTrackOf(slug: TrackSlug): TrackSlug | null {
  const i = TRACK_SLUGS.indexOf(slug);
  return i > 0 ? TRACK_SLUGS[i - 1] : null;
}
