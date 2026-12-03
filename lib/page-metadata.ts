import type { Metadata } from "next";
import { pageMeta, type View, type EventSegment } from "./routes";
import type { Listing } from "./listings";

export function routeMetadata(view: View, listing?: Listing, event?: EventSegment): Metadata {
  const meta = pageMeta(view, listing, event);
  return {
    title: { absolute: meta.title }, description: meta.description,
    alternates: { canonical: meta.canonical },
    openGraph: { title: meta.title, description: meta.description, url: meta.canonical, siteName: "KasAaf", locale: "fr_FR", type: "website", images: [{ url: "/og-kasaaf.png", width: 1200, height: 630, alt: "KasAaf — logements africains documentés" }] },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: ["/og-kasaaf.png"] },
  };
}
