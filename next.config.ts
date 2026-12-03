import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serveur Node autonome (dossier .next/standalone) pour un VPS OVHCloud.
  output: "standalone",
  poweredByHeader: false,
  // Les migrations SQL sont lues au démarrage du serveur.
  outputFileTracingIncludes: { "/**": ["./drizzle/**/*"] },
  async redirects() {
    const old = ["kasaf-logo.svg", "kasaf-logo-light.svg", "kasaf-seal.svg", "kasaf-verification-badge.svg"];
    return old.map((file) => ({ source: `/brand/${file}`, destination: `/brand/${file.replace("kasaf-", "kasaaf-")}`, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
};

export default nextConfig;
