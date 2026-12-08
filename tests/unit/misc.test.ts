import { describe, expect, it } from "vitest";
import { NicknameSchema, containsBlockedWord } from "@/lib/nickname";
import { rateLimit } from "@/lib/rate-limit";
import { safeNextPath } from "@/lib/safe-path";

describe("NicknameSchema", () => {
  it("accepts valid nicknames", () => {
    expect(NicknameSchema.safeParse("ana_dev").success).toBe(true);
    expect(NicknameSchema.safeParse("João.Silva").success).toBe(true);
  });
  it("rejects bad length, characters and profanity", () => {
    expect(NicknameSchema.safeParse("ab").success).toBe(false);
    expect(NicknameSchema.safeParse("a".repeat(21)).success).toBe(false);
    expect(NicknameSchema.safeParse("ana dev").success).toBe(false);
    expect(containsBlockedWord("M3rd4")).toBe(true);
    expect(NicknameSchema.safeParse("p0rr4").success).toBe(false);
  });
});

describe("safeNextPath", () => {
  it("only allows same-site relative paths", () => {
    expect(safeNextPath("/perfil")).toBe("/perfil");
    expect(safeNextPath("//evil.com")).toBe("/trilhas");
    expect(safeNextPath("/\\evil.com")).toBe("/trilhas");
    expect(safeNextPath("https://evil.com")).toBe("/trilhas");
    expect(safeNextPath(null)).toBe("/trilhas");
  });
});

describe("rateLimit", () => {
  it("allows up to the limit per window", () => {
    const key = `test:${Math.random()}`;
    expect(rateLimit(key, 2, 1000, 0)).toBe(true);
    expect(rateLimit(key, 2, 1000, 1)).toBe(true);
    expect(rateLimit(key, 2, 1000, 2)).toBe(false);
    expect(rateLimit(key, 2, 1000, 1001)).toBe(true);
  });
});

describe("normalizeSiteUrl", () => {
  it("adds a scheme and strips paths/trailing slashes", async () => {
    const { normalizeSiteUrl } = await import("@/lib/supabase/env");
    expect(normalizeSiteUrl("claude-code-academy.vercel.app")).toBe(
      "https://claude-code-academy.vercel.app",
    );
    expect(normalizeSiteUrl("https://example.com/")).toBe(
      "https://example.com",
    );
    expect(normalizeSiteUrl("localhost:3000")).toBe("http://localhost:3000");
    expect(normalizeSiteUrl(" http://localhost:3000/ ")).toBe(
      "http://localhost:3000",
    );
    expect(normalizeSiteUrl(undefined)).toBe("http://localhost:3000");
    expect(normalizeSiteUrl("")).toBe("http://localhost:3000");
  });
});
