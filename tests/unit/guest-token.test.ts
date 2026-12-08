import { describe, expect, it } from "vitest";
import {
  GUEST_TOKEN_TTL_MS,
  decodeGuestToken,
  encodeGuestToken,
} from "@/lib/quiz/guest-token";

const attempt = {
  v: 1 as const,
  track: "iniciante" as const,
  questionIds: Array.from(
    { length: 10 },
    (_, i) => `ini-${String(i + 1).padStart(3, "0")}`,
  ),
  answers: { "ini-001": true },
  startedAt: Date.now(),
};

describe("guest token", () => {
  it("round-trips", () => {
    expect(decodeGuestToken(encodeGuestToken(attempt))).toEqual(attempt);
  });

  it("rejects tampered payloads", () => {
    const token = encodeGuestToken(attempt);
    const [, sig] = token.split(".");
    const forged = Buffer.from(
      JSON.stringify({ ...attempt, answers: {} }),
    ).toString("base64url");
    expect(decodeGuestToken(`${forged}.${sig}`)).toBeNull();
    expect(decodeGuestToken(`${token}x`)).toBeNull();
    expect(decodeGuestToken("garbage")).toBeNull();
  });

  it("expires after the TTL", () => {
    const token = encodeGuestToken(attempt);
    expect(
      decodeGuestToken(token, attempt.startedAt + GUEST_TOKEN_TTL_MS + 1),
    ).toBeNull();
  });
});
