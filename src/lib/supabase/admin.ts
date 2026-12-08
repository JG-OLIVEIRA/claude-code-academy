import "server-only";

import { createClient } from "@supabase/supabase-js";
import { supabasePublicEnv } from "./env";

/**
 * Service-role client: bypasses RLS. Only for server code that has already
 * validated the user's session. The only writer of attempts, attempt_answers
 * and track_progress.
 */
export function createSupabaseAdminClient() {
  const env = supabasePublicEnv();
  // Newer "secret" key (sb_secret_…) or the legacy service_role key.
  const serviceKey =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!env || !serviceKey) {
    throw new Error("Supabase service role is not configured");
  }
  return createClient(env.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
