// Complète le serveur autonome (.next/standalone) : fichiers publics,
// ressources statiques compilées et migrations SQL.
import { cp, access } from "node:fs/promises";

const standalone = ".next/standalone";
try { await access(standalone); } catch { process.exit(0); }
await cp("public", `${standalone}/public`, { recursive: true });
await cp(".next/static", `${standalone}/.next/static`, { recursive: true });
await cp("drizzle", `${standalone}/drizzle`, { recursive: true });
console.log("Serveur autonome prêt : node .next/standalone/server.js");
