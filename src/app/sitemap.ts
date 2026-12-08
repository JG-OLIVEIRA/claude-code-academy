import type { MetadataRoute } from "next";
import { TRACK_SLUGS } from "@/lib/content/tracks";
import { siteUrl } from "@/lib/supabase/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    "",
    "/trilhas",
    "/conceitos",
    "/ranking",
    "/privacidade",
    ...TRACK_SLUGS.map((t) => `/quiz/${t}`),
  ].map((path) => ({ url: `${base}${path}` }));
}
