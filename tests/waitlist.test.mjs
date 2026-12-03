import assert from "node:assert/strict";
import test, { after } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createServer } from "vite";
const vite = await createServer({ configFile: false, appType: "custom", server: { middlewareMode: true, hmr: false } });
after(() => vite.close());
const { handleWaitlist } = await vite.ssrLoadModule("/lib/waitlist-service.ts");
const { contactConfig } = await vite.ssrLoadModule("/lib/contact-config.ts");
const { listingPath, legacyDestination, resolveRoute } = await vite.ssrLoadModule("/lib/routes.ts");
const { listings } = await vite.ssrLoadModule("/lib/listings.ts");
function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("../drizzle/0000_brief_kid_colt.sql", import.meta.url), "utf8"));
  const DB = { prepare(sql) { let values = []; return { bind(...args) { values = args; return this; }, async run() { return sqlite.prepare(sql).run(...values); }, async first() { return sqlite.prepare(sql).get(...values) || null; } }; }, async batch(statements) { sqlite.exec("BEGIN"); try { const results = await Promise.all(statements.map(s => s.run())); sqlite.exec("COMMIT"); return results; } catch (e) { sqlite.exec("ROLLBACK"); throw e; } } };
  return { sqlite, DB };
}
const config = { KASAAF_WAITLIST_ENABLED: "true", KASAAF_DATA_CONTROLLER: "Test fixture only", KASAAF_PRIVACY_EMAIL: "privacy@example.test" };
const payload = () => ({ id: crypto.randomUUID(), key: "a".repeat(64), segment: "voyageur", city: "Yaoundé", email: "test@example.test", consent: true });
const request = (body, method = "POST", origin = "http://localhost") => new Request("http://localhost/api/waitlist", { method, headers: { origin, "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("collection requires explicit activation and an identified responsible contact", async () => {
  assert.equal(contactConfig({ KASAAF_WAITLIST_ENABLED: "true" }).enabled, false);
  assert.equal(contactConfig({ KASAAF_WHATSAPP_NUMBER: "unknown" }).whatsappUrl, null);
  const { sqlite, DB } = database();
  assert.equal((await handleWaitlist(request(payload()), { DB })).status, 503);
  assert.equal((await handleWaitlist(request({ ...payload(), consent: false }), { ...config, DB })).status, 400);
  assert.equal((await handleWaitlist(request(payload(), "POST", "https://untrusted.example"), { ...config, DB })).status, 403);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM waitlist_entries").get().n, 0); sqlite.close();
});
test("traveller and host registrations persist, retries are idempotent and private keys control withdrawal", async () => {
  const { sqlite, DB } = database(); const env = { ...config, DB }; const traveller = payload();
  assert.equal((await handleWaitlist(request(traveller), env)).status, 200);
  assert.equal((await handleWaitlist(request(traveller), env)).status, 200);
  const host = { ...payload(), segment: "hote", city: "Abidjan", propertyType: "Villa" };
  assert.equal((await handleWaitlist(request(host), env)).status, 200);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM waitlist_entries").get().n, 2);
  assert.notEqual(sqlite.prepare("SELECT delete_hash FROM waitlist_entries WHERE id = ?").get(host.id).delete_hash, host.key);
  await handleWaitlist(request({ id: traveller.id, key: "b".repeat(64) }, "DELETE"), env);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM waitlist_entries").get().n, 2);
  await handleWaitlist(request(traveller, "DELETE"), { DB });
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM waitlist_entries").get().n, 1); sqlite.close();
});
test("server purges expired entries during intake and rejects oversized input", async () => {
  const { sqlite, DB } = database(); const env = { ...config, DB }; const old = payload();
  await handleWaitlist(request(old), env);
  sqlite.prepare("UPDATE waitlist_entries SET created_at = ?").run(Date.now() - 91 * 86400000);
  await handleWaitlist(request(payload()), env);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM waitlist_entries").get().n, 1);
  assert.equal((await handleWaitlist(request({ ...payload(), email: "a".repeat(5000) }), env)).status, 413); sqlite.close();
});
test("all property routes are unique and legacy links preserve search context", () => {
  assert.equal(new Set(listings.map(listingPath)).size, listings.length);
  for (const listing of listings) assert.equal(resolveRoute(listingPath(listing)).listing.id, listing.id);
  assert.equal(legacyDestination(new URLSearchParams("vue=detail&bien=3&voyageurs=4")), "/douala/logpom-villa-4ch?voyageurs=4");
});
