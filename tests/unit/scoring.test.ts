import { describe, expect, it } from "vitest";
import {
  isBetterAttempt,
  isRoundComplete,
  resultBand,
  scoreAnswers,
} from "@/lib/quiz/scoring";

describe("scoreAnswers", () => {
  it("counts one point per correct answer", () => {
    expect(scoreAnswers([])).toBe(0);
    expect(
      scoreAnswers([
        { questionId: "a", correct: true },
        { questionId: "b", correct: false },
        { questionId: "c", correct: true },
      ]),
    ).toBe(2);
  });
});

describe("resultBand", () => {
  it.each([
    [0, "Continue estudando"],
    [4, "Continue estudando"],
    [5, "Quase lá"],
    [6, "Quase lá"],
    [7, "Mandou bem"],
    [8, "Mandou bem"],
    [9, "Domina o assunto"],
    [10, "Domina o assunto"],
  ])("%i → %s", (score, label) => {
    expect(resultBand(score).label).toBe(label);
  });

  it("rejects out-of-range scores", () => {
    expect(() => resultBand(11)).toThrow(RangeError);
    expect(() => resultBand(-1)).toThrow(RangeError);
  });
});

describe("isRoundComplete", () => {
  const ids = Array.from({ length: 10 }, (_, i) => `q${i}`);
  it("requires every question answered", () => {
    expect(isRoundComplete(ids, ids)).toBe(true);
    expect(isRoundComplete(ids, ids.slice(1))).toBe(false);
    expect(isRoundComplete(ids.slice(1), ids)).toBe(false);
  });
});

describe("isBetterAttempt", () => {
  it("higher score wins, then shorter duration", () => {
    expect(isBetterAttempt({ score: 5, durationSeconds: 100 }, null)).toBe(
      true,
    );
    expect(
      isBetterAttempt(
        { score: 6, durationSeconds: 500 },
        { score: 5, durationSeconds: 100 },
      ),
    ).toBe(true);
    expect(
      isBetterAttempt(
        { score: 4, durationSeconds: 10 },
        { score: 5, durationSeconds: 100 },
      ),
    ).toBe(false);
    expect(
      isBetterAttempt(
        { score: 5, durationSeconds: 90 },
        { score: 5, durationSeconds: 100 },
      ),
    ).toBe(true);
    expect(
      isBetterAttempt(
        { score: 5, durationSeconds: 100 },
        { score: 5, durationSeconds: 100 },
      ),
    ).toBe(false);
    expect(
      isBetterAttempt(
        { score: 5, durationSeconds: 100 },
        { score: 5, durationSeconds: null },
      ),
    ).toBe(true);
  });
});
