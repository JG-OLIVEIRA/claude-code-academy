import { QuestionSchema, type Question } from "./schema";
import { TRACKS, TRACK_SLUGS, type TrackSlug } from "./tracks";

export const MIN_ACTIVE_PER_TRACK = 20;
export const TRUE_RATIO_MIN = 0.4;
export const TRUE_RATIO_MAX = 0.6;
export const STALE_AFTER_DAYS = 180;

export type ContentReport = {
  errors: string[];
  warnings: string[];
  questions: Question[];
};

/**
 * Validates the question bank (prd.md §4.4). `files` maps a track slug to the
 * raw parsed JSON of `content/questions/<track>.json`.
 */
export function validateContent(
  files: Partial<Record<TrackSlug, unknown>>,
  conceptSlugs: ReadonlySet<string>,
  today: Date = new Date(),
): ContentReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const questions: Question[] = [];
  const seenIds = new Set<string>();

  for (const track of TRACKS) {
    const raw = files[track.slug];
    const where = `${track.slug}.json`;
    if (raw === undefined) {
      errors.push(`${where}: arquivo ausente`);
      continue;
    }
    if (!Array.isArray(raw)) {
      errors.push(`${where}: deve ser um array de perguntas`);
      continue;
    }

    const valid: Question[] = [];
    raw.forEach((item, index) => {
      const parsed = QuestionSchema.safeParse(item);
      if (!parsed.success) {
        const id =
          typeof item === "object" && item && "id" in item
            ? String(item.id)
            : `#${index}`;
        for (const issue of parsed.error.issues) {
          errors.push(
            `${where} ${id}: ${issue.path.join(".") || "(raiz)"} — ${issue.message}`,
          );
        }
        return;
      }
      valid.push(parsed.data);
    });

    for (const q of valid) {
      const where2 = `${where} ${q.id}`;
      if (seenIds.has(q.id)) errors.push(`${where2}: id duplicado`);
      seenIds.add(q.id);
      if (q.track !== track.slug)
        errors.push(`${where2}: track "${q.track}" no arquivo errado`);
      if (!q.id.startsWith(`${track.idPrefix}-`)) {
        errors.push(`${where2}: prefixo do id deve ser "${track.idPrefix}-"`);
      }
      if (q.conceptSlug && !conceptSlugs.has(q.conceptSlug)) {
        errors.push(
          `${where2}: conceptSlug "${q.conceptSlug}" não existe no glossário`,
        );
      }
      const ageDays =
        (today.getTime() - Date.parse(`${q.verifiedAt}T00:00:00Z`)) /
        86_400_000;
      if (ageDays > STALE_AFTER_DAYS) {
        warnings.push(
          `${where2}: verifiedAt ${q.verifiedAt} tem mais de ${STALE_AFTER_DAYS} dias`,
        );
      }
    }

    const active = valid.filter((q) => q.active);
    if (active.length < MIN_ACTIVE_PER_TRACK) {
      errors.push(
        `${where}: ${active.length} perguntas ativas (mínimo ${MIN_ACTIVE_PER_TRACK})`,
      );
    }
    if (active.length > 0) {
      const ratio = active.filter((q) => q.answer).length / active.length;
      if (ratio < TRUE_RATIO_MIN || ratio > TRUE_RATIO_MAX) {
        errors.push(
          `${where}: ${Math.round(ratio * 100)}% de verdadeiras (deve ficar entre ${TRUE_RATIO_MIN * 100}% e ${TRUE_RATIO_MAX * 100}%)`,
        );
      }
    }
    questions.push(...valid);
  }

  for (const key of Object.keys(files)) {
    if (!(TRACK_SLUGS as readonly string[]).includes(key)) {
      warnings.push(`${key}.json: trilha desconhecida, ignorada`);
    }
  }

  return { errors, warnings, questions };
}
