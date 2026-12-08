import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { supabasePublicEnv } from "./env";

/**
 * Per-request server client acting as the signed-in user (anon key + session
 * cookies, RLS applies). Returns null when Supabase isn't configured.
 */
export async function createSupabaseServerClient() {
  const env = supabasePublicEnv();
  if (!env) return null;
  // Every Supabase read is per-request: keep it out of (runtime) prerenders,
  // where in-flight fetches are aborted when the prerender completes.
  await connection();
  const cookieStore = await cookies();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // The proxy refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}
