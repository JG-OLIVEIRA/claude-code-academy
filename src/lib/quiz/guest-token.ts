import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { TrackSlugSchema } from "@/lib/content/schema";

/**
 * Guest attempts have no DB row. Their state travels in an HMAC-signed token
 * that the server re-issues after every answer, so the client can't forge the
 * question list or the recorded answers. Guest scores never reach the ranking,
 * so replaying an older token is harmless (prd.md §3.3).
 */

export const GUEST_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

const GuestAttemptSchema = z.object({
  v: z.literal(1),
  track: TrackSlugSchema,
  questionIds: z.array(z.string()).length(10),
  /** questionId → user's answer */
  answers: z.record(z.string(), z.boolean()),
  startedAt: z.number().int(),
});

export type GuestAttempt = z.infer<typeof GuestAttemptSchema>;

function secret(): string {
  const value = process.env.GUEST_ATTEMPT_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("GUEST_ATTEMPT_SECRET is not set");
  }
  return "dev-only-guest-attempt-secret";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function encodeGuestToken(attempt: GuestAttempt): string {
  const payload = Buffer.from(JSON.stringify(attempt)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

/** Returns the attempt if the signature is valid and the token hasn't expired. */
export function decodeGuestToken(
  token: string,
  now: number = Date.now(),
): GuestAttempt | null {
  if (typeof token !== "string" || token.length > 4096) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given))
    return null;

  try {
    const parsed = GuestAttemptSchema.safeParse(
      JSON.parse(Buffer.from(payload, "base64url").toString("utf8")),
    );
    if (!parsed.success) return null;
    if (now - parsed.data.startedAt > GUEST_TOKEN_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}
