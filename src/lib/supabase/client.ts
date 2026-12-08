"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabasePublicEnv } from "./env";

/** Browser client (anon key, RLS applies). Returns null when Supabase isn't configured. */
export function createSupabaseBrowserClient() {
  const env = supabasePublicEnv();
  return env ? createBrowserClient(env.url, env.anonKey) : null;
}
