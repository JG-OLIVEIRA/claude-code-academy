import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONCEPT_SLUGS } from "@/lib/content/concepts";
import { getActiveQuestions, getQuestionById } from "@/lib/content/loader";
import { QuestionSchema, toPublicQuestion } from "@/lib/content/schema";
import { TRACK_SLUGS } from "@/lib/content/tracks";
import { validateContent } from "@/lib/content/validate";

const valid = (id: string, track: string, answer: boolean) => ({
  id,
  track,
  topic: "t",
  statement: "Uma afirmação de teste válida.",
  answer,
  explanation: "Uma explicação suficientemente longa.",
  sourceUrl: "https://code.claude.com/docs/en/overview",
  verifiedAt: "2026-12-01",
});

function trackFile(prefix: string, track: string, trueCount = 10, total = 20) {
  return Array.from({ length: total }, (_, i) =>
    valid(`${prefix}-${String(i + 1).padStart(3, "0")}`, track, i < trueCount),
  );
}

function fullBank() {
  return {
    iniciante: trackFile("ini", "iniciante"),
    intermediario: trackFile("int", "intermediario"),
    avancado: trackFile("ava", "avancado"),
    especialista: trackFile("esp", "especialista"),
  };
}

const today = new Date("2026-12-08T00:00:00Z");

describe("validateContent", () => {
  it("accepts a valid bank", () => {
    const r = validateContent(fullBank(), CONCEPT_SLUGS, today);
    expect(r.errors).toEqual([]);
    expect(r.questions).toHaveLength(80);
  });

  it("rejects schema errors", () => {
    const bank = fullBank();
    bank.iniciante[0] = { ...bank.iniciante[0], statement: "curta" };
    expect(validateContent(bank, CONCEPT_SLUGS, today).errors.join()).toMatch(
      /statement/,
    );
  });

  it("rejects duplicate ids and wrong prefixes", () => {
    const bank = fullBank();
    bank.iniciante[1] = { ...bank.iniciante[1], id: "ini-001" };
    bank.intermediario[0] = { ...bank.intermediario[0], id: "ini-099" };
    const errors = validateContent(bank, CONCEPT_SLUGS, today).errors.join(
      "\n",
    );
    expect(errors).toMatch(/duplicado/);
    expect(errors).toMatch(/prefixo/);
  });

  it("requires 20 active questions per track", () => {
    const bank = fullBank();
    bank.avancado = trackFile("ava", "avancado", 10, 19);
    expect(validateContent(bank, CONCEPT_SLUGS, today).errors.join()).toMatch(
      /mínimo 20/,
    );
  });

  it("requires 40–60% true statements", () => {
    const bank = fullBank();
    bank.especialista = trackFile("esp", "especialista", 13);
    expect(validateContent(bank, CONCEPT_SLUGS, today).errors.join()).toMatch(
      /verdadeiras/,
    );
  });

  it("rejects unknown concept slugs", () => {
    const bank = fullBank();
    bank.iniciante[0] = {
      ...bank.iniciante[0],
      conceptSlug: "nao-existe",
    } as never;
    expect(validateContent(bank, CONCEPT_SLUGS, today).errors.join()).toMatch(
      /conceptSlug/,
    );
  });

  it("warns (not errors) when verifiedAt is older than 180 days", () => {
    const bank = fullBank();
    bank.iniciante[0] = { ...bank.iniciante[0], verifiedAt: "2026-01-01" };
    const r = validateContent(bank, CONCEPT_SLUGS, today);
    expect(r.errors).toEqual([]);
    expect(r.warnings.join()).toMatch(/180 dias/);
  });
});

describe("real question bank", () => {
  it("passes validation", () => {
    const files = Object.fromEntries(
      TRACK_SLUGS.map((t) => [
        t,
        JSON.parse(
          readFileSync(
            join(__dirname, "../../content/questions", `${t}.json`),
            "utf8",
          ),
        ),
      ]),
    );
    expect(validateContent(files, CONCEPT_SLUGS).errors).toEqual([]);
  });

  it("loader exposes ≥ 20 active questions per track", () => {
    for (const t of TRACK_SLUGS)
      expect(getActiveQuestions(t).length).toBeGreaterThanOrEqual(20);
    expect(getQuestionById("ini-001")?.track).toBe("iniciante");
  });

  it("public projection never carries the answer key", () => {
    const q = QuestionSchema.parse(getQuestionById("int-001"));
    expect(Object.keys(toPublicQuestion(q)).sort()).toEqual([
      "id",
      "statement",
    ]);
  });
});
