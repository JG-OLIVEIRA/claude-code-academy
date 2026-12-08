import { describe, expect, it } from "vitest";
import {
  GUEST_STORAGE_KEY,
  getGuestResult,
  guestUnlockedTracks,
  readGuestState,
  saveGuestResult,
  type GuestResult,
} from "@/lib/guest/storage";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    data,
  };
}

const result = (
  id: string,
  track: GuestResult["track"],
  score: number,
): GuestResult => ({
  id,
  track,
  score,
  durationSeconds: 60,
  finishedAt: "2026-12-08T00:00:00Z",
  wrong: [],
});

describe("guest storage", () => {
  it("returns empty state when storage is unavailable", () => {
    expect(readGuestState(null)).toEqual({ bestScores: {}, results: [] });
    expect(saveGuestResult(result("a", "iniciante", 8), null)).toBe(false);
  });

  it("tolerates storage that throws", () => {
    const broken = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceeded");
      },
    };
    expect(readGuestState(broken).bestScores).toEqual({});
    expect(saveGuestResult(result("a", "iniciante", 8), broken)).toBe(false);
  });

  it("tolerates corrupted JSON and invalid values", () => {
    const s = memoryStorage();
    s.setItem(GUEST_STORAGE_KEY, "{not json");
    expect(readGuestState(s).bestScores).toEqual({});
    s.setItem(
      GUEST_STORAGE_KEY,
      JSON.stringify({ bestScores: { iniciante: 99, foo: 5, avancado: 7 } }),
    );
    expect(readGuestState(s).bestScores).toEqual({ avancado: 7 });
  });

  it("keeps the best score and the results", () => {
    const s = memoryStorage();
    saveGuestResult(result("a", "iniciante", 8), s);
    saveGuestResult(result("b", "iniciante", 5), s);
    expect(readGuestState(s).bestScores.iniciante).toBe(8);
    expect(getGuestResult("b", s)?.score).toBe(5);
    expect([...guestUnlockedTracks(s)].sort()).toEqual([
      "iniciante",
      "intermediario",
    ]);
  });
});
