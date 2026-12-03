import { contactConfig } from "./contact-config";
import { SITE_URL } from "./site";

type Statement = { bind(...values: unknown[]): Statement; run(): Promise<unknown>; first<T = Record<string, unknown>>(): Promise<T | null> };
export type WaitlistDB = { prepare(sql: string): Statement; batch(statements: Statement[]): Promise<unknown> };
export type WaitlistEnv = Record<string, unknown> & { DB?: WaitlistDB };
const json = (value: unknown, status = 200) => Response.json(value, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
const cities = ["Douala", "Yaoundé", "Libreville", "Abidjan", "Dakar"];
const types = ["Villa", "Appartement", "Résidence", "Autre"];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const secret = /^[0-9a-f]{64}$/;
const sha256 = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))).map((b) => b.toString(16).padStart(2, "0")).join("");

async function limitedBody(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new Error("TYPE");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("BODY");
  let size = 0; let text = ""; const decoder = new TextDecoder();
  while (true) { const { value, done } = await reader.read(); if (done) break; size += value.byteLength; if (size > 4096) { await reader.cancel(); throw new Error("SIZE"); } text += decoder.decode(value, { stream: true }); }
  return JSON.parse(text + decoder.decode());
}

export async function handleWaitlist(request: Request, env: WaitlistEnv) {
  const config = contactConfig(env);
  if (request.method === "GET") return json(config);
  if (!["POST", "DELETE"].includes(request.method)) return json({ error: "Méthode non autorisée." }, 405);
  const origin = request.headers.get("origin");
  if (!origin || ![new URL(request.url).origin, SITE_URL].includes(origin)) return json({ error: "Origine de la demande non autorisée." }, 403);
  // Aucun contenu du formulaire n'est lu lorsque la collecte n'est pas activée.
  if (request.method === "POST" && !config.enabled) return json({ error: "La liste d’attente n’est pas encore ouverte. Aucune donnée n’a été enregistrée." }, 503);
  if (!env.DB) return json({ error: "Service temporairement indisponible. Aucune inscription confirmée." }, 503);
  let body;
  try { body = await limitedBody(request); } catch (error) { return json({ error: "Demande invalide." }, (error as Error).message === "SIZE" ? 413 : 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Demande invalide." }, 400);
  try {
    if (request.method === "DELETE") {
      if (!uuid.test(body.id || "") || !secret.test(body.key || "")) return json({ error: "Code de retrait invalide." }, 400);
      await env.DB.prepare("DELETE FROM waitlist_entries WHERE id = ? AND delete_hash = ?").bind(body.id, await sha256(body.key)).run();
      return json({ removed: true });
    }
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (body.consent !== true || !["voyageur", "hote"].includes(body.segment) || !cities.includes(body.city) || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email) || email.length > 254 || !uuid.test(body.id || "") || !secret.test(body.key || "") || (body.segment === "hote" && !types.includes(body.propertyType))) return json({ error: "Vérifiez l’e-mail, la ville, votre profil et votre accord." }, 400);
    if (body.website) return json({ error: "La demande n’a pas été enregistrée." }, 400);
    const now = Date.now(); const bucket = Math.floor(now / 60000);
    const rate = await env.DB.prepare("INSERT INTO waitlist_limits (bucket, count) VALUES (?, 1) ON CONFLICT(bucket) DO UPDATE SET count = count + 1 RETURNING count").bind(bucket).first<{ count: number }>();
    if (!rate || rate.count > 30) return json({ error: "Trop de demandes. Veuillez réessayer dans une minute." }, 429);
    const hash = await sha256(body.key);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM waitlist_entries WHERE created_at < ?").bind(now - config.retentionDays * 86400000),
      env.DB.prepare("DELETE FROM waitlist_limits WHERE bucket < ?").bind(bucket - 60),
      env.DB.prepare("INSERT INTO waitlist_entries (id, segment, email, city, property_type, consent_version, created_at, delete_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING").bind(body.id, body.segment, email, body.city, body.segment === "hote" ? body.propertyType : null, "waitlist-2026-09-v1", now, hash),
    ]);
    const saved = await env.DB.prepare("SELECT delete_hash FROM waitlist_entries WHERE id = ?").bind(body.id).first<{ delete_hash: string }>();
    if (!saved || saved.delete_hash !== hash) return json({ error: "Impossible de confirmer cette inscription. Rechargez le formulaire." }, 409);
    return json({ saved: true });
  } catch {
    console.error("KasAaf waitlist: storage operation failed");
    return json({ error: "Le service n’a pas pu confirmer l’inscription. Réessayez ; vos saisies sont conservées dans cette page." }, 503);
  }
}
