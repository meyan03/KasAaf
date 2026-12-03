import { TravelerAssistant } from "@/components/traveler-assistant";
import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/pwa-register";
import { PILOT_PHASE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "KasAaf — Logements africains documentés", template: "%s | KasAaf" },
  description:
    "Villas et appartements à Douala, Yaoundé, Libreville, Abidjan et Dakar. Énergie de secours, réserve d'eau, connectivité et accès documentés avant toute mise en réservation.",
  // La balise « keywords » a été retirée : elle n'est plus exploitée par les moteurs
  // depuis 2009 et sa présence signale un site amateur.
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  // Phase pilote : pas d'indexation tant que les mentions légales sont incomplètes
  // et que les fiches sont des démonstrations. Piloté depuis lib/site.ts.
  robots: { index: !PILOT_PHASE, follow: !PILOT_PHASE },
  openGraph: {
    title: "KasAaf — Logements africains documentés",
    description: "Découvrez le projet KasAaf et ses exemples fictifs de logements en Afrique. Société en création, réservations non ouvertes.",
    url: "/",
    siteName: "KasAaf",
    locale: "fr_FR",
    type: "website",
    images: [{ url: "/og-kasaaf.png", width: 1200, height: 630, alt: "KasAaf — logements africains documentés" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "KasAaf — Logements africains documentés",
    description: "Maisons et villas documentées à Douala, Libreville, Abidjan, Dakar et au-delà.",
    images: ["/og-kasaaf.png"],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    shortcut: "/favicon.svg",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "KasAaf", statusBarStyle: "black-translucent" },
  applicationName: "KasAaf",
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
  width: "device-width",
  initialScale: 1,
};

// Organisation plutôt que WebSite + SearchAction : la recherche interne n'expose
// aucune URL indexable, déclarer une SearchAction serait une donnée structurée fausse.
const structuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "KasAaf",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/kasaaf-logo.svg`,
  description:
    "Projet de plateforme de logements documentés en Afrique centrale et de l'Ouest. Prototype sans réservation ouverte.",
  areaServed: ["CM", "GA", "CI", "SN"],
  // À compléter avant le GO LIVE :
  // contactPoint: { "@type": "ContactPoint", contactType: "customer service",
  //                 telephone: "", email: "", availableLanguage: ["fr", "en"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        {children}
        <TravelerAssistant />
        <PwaRegister />
      </body>
    </html>
  );
}
