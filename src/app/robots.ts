import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/supabase/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/perfil", "/revisao", "/historico", "/resultado/", "/auth/"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
