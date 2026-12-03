import type { MetadataRoute } from "next";
import { SITE_URL, PILOT_PHASE } from "@/lib/site";
import { listings } from "@/lib/listings";
import { listingPath, eventSegments } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  // Les exemples fictifs restent hors index jusqu’à l’ouverture commerciale.
  if (PILOT_PHASE) return [];
  const routes = ["/hotels-partenaires", "/", "/logements", "/groupes", "/hotes", "/pro", "/partenaires", "/aide", "/notre-standard", "/contact", "/mentions-legales", "/confidentialite", "/conditions-generales", "/compliance", "/fonctionnement-classement", "/a-propos/evenements", "/a-propos/implantations", "/a-propos/mediaroom", ...eventSegments.map((e) => `/evenements/${e.slug}`), ...listings.map(listingPath)];
  return routes.map((route) => ({ url: `${SITE_URL}${route}`, changeFrequency: route === "/" || route === "/logements" ? "weekly" : "monthly", priority: route === "/" ? 1 : .7 }));
}
