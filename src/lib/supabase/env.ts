/**
 * Supabase is optional in local development: without it the app runs in
 * guest-only mode (login, history, review and ranking are disabled).
 */
export function supabasePublicEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Supabase's newer "publishable" key (sb_publishable_…) replaces the legacy
  // anon key; both work the same here. Keep the literal process.env reads so
  // Next.js can inline NEXT_PUBLIC_* values into the client bundle.
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anonKey ? { url, anonKey } : null;
}

export function isSupabaseConfigured(): boolean {
  return supabasePublicEnv() !== null;
}

/**
 * Absolute base URL of the site (no trailing slash). Tolerates a value set
 * without a scheme (e.g. "app.vercel.app" → "https://app.vercel.app"). Falls
 * back to Vercel's production/deployment host, then to localhost.
 */
export function siteUrl(): string {
  return normalizeSiteUrl(
    process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      process.env.VERCEL_URL,
  );
}

export function normalizeSiteUrl(value: string | undefined): string {
  const raw = value?.trim();
  if (!raw) return "http://localhost:3000";
  const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(raw);
  const withScheme = /^https?:\/\//i.test(raw)
    ? raw
    : `${isLocal ? "http" : "https"}://${raw}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    return "http://localhost:3000";
  }
}
