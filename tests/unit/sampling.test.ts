import { describe, expect, it } from "vitest";
import { ROUND_SIZE, sampleQuestionIds, shuffle } from "@/lib/quiz/sampling";

const pool = Array.from(
  { length: 20 },
  (_, i) => `ini-${String(i + 1).padStart(3, "0")}`,
);

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("sampleQuestionIds", () => {
  it("returns 10 unique ids from the pool", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const ids = sampleQuestionIds(pool, { random: seeded(seed) });
      expect(ids).toHaveLength(ROUND_SIZE);
      expect(new Set(ids).size).toBe(ROUND_SIZE);
      for (const id of ids) expect(pool).toContain(id);
    }
  });

  it("ignores duplicates in the pool", () => {
    const ids = sampleQuestionIds([...pool, ...pool]);
    expect(new Set(ids).size).toBe(ROUND_SIZE);
  });

  it("prioritizes unseen questions", () => {
    const seen = new Set(pool.slice(0, 15)); // 5 unseen
    for (let seed = 1; seed <= 20; seed++) {
      const ids = sampleQuestionIds(pool, { seen, random: seeded(seed) });
      for (const unseen of pool.slice(15)) expect(ids).toContain(unseen);
    }
  });

  it("then prioritizes previously wrong questions over correct ones", () => {
    const seen = new Set(pool.slice(0, 15)); // 5 unseen
    const wrong = new Set(pool.slice(0, 5)); // 5 wrong
    for (let seed = 1; seed <= 20; seed++) {
      const ids = new Set(
        sampleQuestionIds(pool, { seen, wrong, random: seeded(seed) }),
      );
      for (const id of [...pool.slice(15), ...pool.slice(0, 5)])
        expect(ids.has(id)).toBe(true);
    }
  });

  it("returns fewer when the pool is small", () => {
    expect(sampleQuestionIds(pool.slice(0, 3))).toHaveLength(3);
  });

  it("shuffles the final order", () => {
    const seen = new Set(pool.slice(0, 10));
    const orders = new Set(
      Array.from({ length: 10 }, (_, s) =>
        sampleQuestionIds(pool, { seen, random: seeded(s + 1) }).join(),
      ),
    );
    expect(orders.size).toBeGreaterThan(1);
  });
});

describe("shuffle", () => {
  it("keeps the same elements and does not mutate", () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input, seeded(7));
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});
