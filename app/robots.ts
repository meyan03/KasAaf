import type { MetadataRoute } from "next";
import { PILOT_PHASE, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Phase pilote : aucune exploration. Les fiches de démonstration et les pages
  // juridiques encore incomplètes ne doivent pas être indexées.
  if (PILOT_PHASE) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
