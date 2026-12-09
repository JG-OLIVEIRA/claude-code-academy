import { describe, expect, it } from "vitest";
import { CONCEPTS } from "@/lib/content/concepts";
import { getActiveQuestions } from "@/lib/content/loader";
import { TRACK_SLUGS } from "@/lib/content/tracks";

const questions = TRACK_SLUGS.flatMap((t) => getActiveQuestions(t));
const bySlug = new Map(CONCEPTS.map((c) => [c.slug, c]));

describe("glossary covers the quiz", () => {
  it("links every active question to a concept", () => {
    const missing = questions.filter((q) => !q.conceptSlug).map((q) => q.id);
    expect(missing).toEqual([]);
  });

  it("lists each question's track on its concept", () => {
    const wrong = questions
      .filter((q) => q.conceptSlug)
      .filter((q) => !bySlug.get(q.conceptSlug!)?.tracks.includes(q.track))
      .map((q) => `${q.id} → ${q.conceptSlug}`);
    expect(wrong).toEqual([]);
  });

  it("gives every concept a full entry", () => {
    for (const c of CONCEPTS) {
      expect(c.tracks.length, c.slug).toBeGreaterThan(0);
      expect(c.body.length, c.slug).toBeGreaterThan(0);
      expect(c.keyPoints.length, c.slug).toBeGreaterThan(0);
      expect(c.docs.length, c.slug).toBeGreaterThan(0);
      for (const d of c.docs) {
        expect(d.url, c.slug).toMatch(/^https:\/\/code\.claude\.com\/docs\//);
      }
    }
  });

  it("has unique slugs", () => {
    expect(bySlug.size).toBe(CONCEPTS.length);
  });

  it("closes every inline code span", () => {
    for (const c of CONCEPTS) {
      const texts = [
        c.summary,
        ...c.body,
        ...c.keyPoints,
        c.example ?? "",
        ...(c.misconceptions ?? []).flatMap((m) => [m.claim, m.truth]),
      ];
      for (const t of texts) {
        expect(t.split("`").length % 2, `${c.slug}: ${t}`).toBe(1);
      }
    }
  });
});
