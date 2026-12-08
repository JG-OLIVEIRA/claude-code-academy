export const ROUND_SIZE = 10;

export type Random = () => number;

/** Fisher–Yates shuffle; returns a new array. */
export function shuffle<T>(
  items: readonly T[],
  random: Random = Math.random,
): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export type SampleOptions = {
  size?: number;
  /** Question ids the user has already answered at least once. */
  seen?: ReadonlySet<string>;
  /** Question ids the user got wrong the last time they answered them. */
  wrong?: ReadonlySet<string>;
  random?: Random;
};

/**
 * Picks `size` unique question ids from `pool` (prd.md §3.3): unseen questions
 * first, then previously wrong ones, then the rest. The final order is random.
 */
export function sampleQuestionIds(
  pool: readonly string[],
  options: SampleOptions = {},
): string[] {
  const {
    size = ROUND_SIZE,
    seen = new Set(),
    wrong = new Set(),
    random = Math.random,
  } = options;
  const unique = [...new Set(pool)];
  const unseen = unique.filter((id) => !seen.has(id));
  const wrongSeen = unique.filter((id) => seen.has(id) && wrong.has(id));
  const rest = unique.filter((id) => seen.has(id) && !wrong.has(id));

  const picked = [
    ...shuffle(unseen, random),
    ...shuffle(wrongSeen, random),
    ...shuffle(rest, random),
  ].slice(0, size);

  return shuffle(picked, random);
}
