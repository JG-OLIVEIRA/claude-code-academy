import { test } from "@playwright/test";

// Flows that need a real Supabase project (magic link, history, review,
// ranking opt-in). Run them against a Supabase test project by setting
// NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
// SUPABASE_SECRET_KEY and E2E_SUPABASE=1.
const enabled = process.env.E2E_SUPABASE === "1";

test.describe("com Supabase", () => {
  test.skip(!enabled, "E2E_SUPABASE=1 não definido");

  test.fixme("logado vê histórico e revisão de erros", async () => {});
  test.fixme("ranking não exibe quem não deu opt-in", async () => {});
});
