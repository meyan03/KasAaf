import "server-only";
import { getDatabase } from "@/db";

/**
 * Variables d'environnement serveur (fichier .env ou paramètres de l'hébergeur).
 * Remplace les « bindings » Cloudflare de la version prototype.
 */
export function serverEnv(): Record<string, unknown> & { DB?: ReturnType<typeof getDatabase> } {
  return { ...process.env, DB: getDatabase() };
}
