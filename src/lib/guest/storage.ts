import { isTrackSlug, type TrackSlug } from "@/lib/content/tracks";
import type { AnswerFeedback, PublicQuestion } from "@/lib/content/schema";
import { unlockedTracks, type BestScores } from "@/lib/quiz/unlock";

/**
 * Guest progress lives in localStorage (prd.md §3.3). Every access is wrapped
 * in try/catch: storage may be unavailable (private mode, disabled, quota).
 */

export const GUEST_STORAGE_KEY = "cca:guest:v1";
const MAX_RESULTS = 20;

export type GuestResult = {
  id: string;
  track: TrackSlug;
  score: number;
  finishedAt: string;
  durationSeconds: number;
  wrong: (PublicQuestion & AnswerFeedback & { userAnswer: boolean })[];
};

export type GuestState = {
  bestScores: BestScores;
  results: GuestResult[];
  /** Set after unlocks are imported into an account, so it runs only once. */
  importedAt?: string;
};

const EMPTY: GuestState = { bestScores: {}, results: [] };

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readGuestState(
  storage: StorageLike | null = defaultStorage(),
): GuestState {
  if (!storage) return EMPTY;
  try {
    const raw = storage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<GuestState>;
    const bestScores: BestScores = {};
    for (const [track, score] of Object.entries(parsed.bestScores ?? {})) {
      if (
        isTrackSlug(track) &&
        Number.isInteger(score) &&
        score >= 0 &&
        score <= 10
      ) {
        bestScores[track] = score;
      }
    }
    const results = Array.isArray(parsed.results)
      ? parsed.results.slice(0, MAX_RESULTS)
      : [];
    return { bestScores, results, importedAt: parsed.importedAt };
  } catch {
    return EMPTY;
  }
}

function writeGuestState(
  state: GuestState,
  storage: StorageLike | null,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
    notify();
    return true;
  } catch {
    return false;
  }
}

/** Saves a finished round: keeps it for /resultado and updates the best score. */
export function saveGuestResult(
  result: GuestResult,
  storage: StorageLike | null = defaultStorage(),
): boolean {
  const state = readGuestState(storage);
  const best = state.bestScores[result.track] ?? 0;
  return writeGuestState(
    {
      ...state,
      bestScores: {
        ...state.bestScores,
        [result.track]: Math.max(best, result.score),
      },
      results: [
        result,
        ...state.results.filter((r) => r.id !== result.id),
      ].slice(0, MAX_RESULTS),
    },
    storage,
  );
}

export function getGuestResult(
  id: string,
  storage: StorageLike | null = defaultStorage(),
): GuestResult | null {
  return readGuestState(storage).results.find((r) => r.id === id) ?? null;
}

export function guestUnlockedTracks(
  storage: StorageLike | null = defaultStorage(),
): Set<TrackSlug> {
  return unlockedTracks(readGuestState(storage).bestScores);
}

export function markGuestImported(
  storage: StorageLike | null = defaultStorage(),
): boolean {
  const state = readGuestState(storage);
  return writeGuestState(
    { ...state, importedAt: new Date().toISOString() },
    storage,
  );
}

// Minimal subscription so components can use useSyncExternalStore.
const listeners = new Set<() => void>();

function notify() {
  for (const l of listeners) l();
}

export function subscribeGuestState(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === GUEST_STORAGE_KEY) listener();
  };
  if (typeof window !== "undefined")
    window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined")
      window.removeEventListener("storage", onStorage);
  };
}

/** Raw snapshot string for useSyncExternalStore (stable between calls). */
export function guestSnapshot(): string | null {
  try {
    return defaultStorage()?.getItem(GUEST_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}
