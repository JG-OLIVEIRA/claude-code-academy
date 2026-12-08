import "server-only";

// Static imports so the bank is bundled with the server build. These modules
// must never be imported from a client component: `server-only` enforces it.
import avancado from "../../../content/questions/avancado.json";
import especialista from "../../../content/questions/especialista.json";
import iniciante from "../../../content/questions/iniciante.json";
import intermediario from "../../../content/questions/intermediario.json";
import { QuestionFileSchema, type Question } from "./schema";
import type { TrackSlug } from "./tracks";

let bank: Map<string, Question> | null = null;

function loadBank(): Map<string, Question> {
  if (bank) return bank;
  const all = [
    ...QuestionFileSchema.parse(iniciante),
    ...QuestionFileSchema.parse(intermediario),
    ...QuestionFileSchema.parse(avancado),
    ...QuestionFileSchema.parse(especialista),
  ];
  bank = new Map(all.map((q) => [q.id, q]));
  return bank;
}

/** Active questions of a track (the pool rounds are sampled from). */
export function getActiveQuestions(track: TrackSlug): Question[] {
  return [...loadBank().values()].filter((q) => q.track === track && q.active);
}

/** Any question by id, including inactive ones (needed for history/review). */
export function getQuestionById(id: string): Question | undefined {
  return loadBank().get(id);
}
