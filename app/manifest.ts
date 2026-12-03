import type { MetadataRoute } from "next";

// Manifeste de l'app web installable (PWA) : « Ajouter à l'écran d'accueil ».
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "KasAaf — Logements africains documentés",
    short_name: "KasAaf",
    description: "Villas et appartements documentés à Douala, Yaoundé, Libreville, Abidjan et Dakar.",
    lang: "fr",
    dir: "ltr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f5f2ec",
    theme_color: "#0b1220",
    categories: ["travel", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Logements", url: "/logements", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Aide", url: "/aide", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
