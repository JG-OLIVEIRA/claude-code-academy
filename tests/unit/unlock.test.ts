import { describe, expect, it } from "vitest";
import {
  isTrackUnlocked,
  unlockedTracks,
  unlocksNext,
} from "@/lib/quiz/unlock";

describe("unlock", () => {
  it("track 1 is always unlocked", () => {
    expect([...unlockedTracks({})]).toEqual(["iniciante"]);
  });

  it("≥ 7/10 unlocks the next track", () => {
    expect(unlocksNext(6)).toBe(false);
    expect(unlocksNext(7)).toBe(true);
    expect(isTrackUnlocked("intermediario", { iniciante: 6 })).toBe(false);
    expect(isTrackUnlocked("intermediario", { iniciante: 7 })).toBe(true);
  });

  it("chains unlocks track by track", () => {
    const set = unlockedTracks({
      iniciante: 10,
      intermediario: 8,
      avancado: 3,
    });
    expect([...set].sort()).toEqual(["avancado", "iniciante", "intermediario"]);
    expect(set.has("especialista")).toBe(false);
  });

  it("accepts explicitly unlocked tracks (guest import)", () => {
    expect(isTrackUnlocked("avancado", {}, ["avancado"])).toBe(true);
  });
});
