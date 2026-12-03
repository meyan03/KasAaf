import assert from "node:assert/strict";
import test from "node:test";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before } from "node:test";

// Démarre le serveur autonome compilé (npm run build) sur un port libre.
const PORT = 3900 + (process.pid % 90);
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.kasaaf.fr";
let server;
before(async () => {
  server = spawn(process.execPath, [".next/standalone/server.js"], {
    env: { ...process.env, PORT: String(PORT), HOSTNAME: "127.0.0.1", NODE_NO_WARNINGS: "1", KASAAF_DB_PATH: join(mkdtempSync(join(tmpdir(), "kasaaf-")), "test.sqlite") },
    stdio: "ignore",
  });
  for (let i = 0; i < 100; i++) {
    try { await fetch(`http://127.0.0.1:${PORT}/robots.txt`); return; } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
  throw new Error("Le serveur de test n'a pas démarré.");
});
after(() => server?.kill());

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

test("does not expose development preview metadata", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.doesNotMatch(await response.text(), developmentPreviewMeta);
});

function render(path) {
  return fetch(`http://127.0.0.1:${PORT}${path}`, { headers: { accept: "text/html" }, redirect: "manual" });
}

test("PWA manifest, service worker and icons are served", async () => {
  const manifest = await (await render("/manifest.webmanifest")).json();
  assert.equal(manifest.short_name, "KasAaf");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.some((i) => i.purpose === "maskable"));
  for (const path of ["/sw.js", "/offline.html", "/icons/icon-512.png"]) assert.equal((await render(path)).status, 200, path);
  const html = await (await render("/")).text();
  assert.match(html, /<link rel="manifest" href="\/manifest.webmanifest"/);
});

test("property URLs render the correct title, description, canonical and property before hydration", async () => {
  for (const [path, city, area] of [["/douala/logpom-villa-4ch", "Douala", "Logpom"], ["/yaounde/odza-villa-4ch", "Yaoundé", "Odza"]]) {
    const response = await render(path); assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, new RegExp(`<title>[^<]*${area}, ${city}[^<]*KasAaf</title>`));
    assert.match(html, new RegExp(`<meta[^>]+name="description"[^>]+content="[^">]*${area}, ${city}`));
    assert.ok(html.includes(`${SITE}${path}`));
    assert.match(html, /<h1[^>]*>Villa /);
    assert.doesNotMatch(html.match(/<footer[\s\S]*?<\/footer>/)?.[0] || "", /<h[1-6][\s>]/);
  }
});
test("legacy property links redirect and unknown property paths return 404", async () => {
  const response = await render("/?vue=detail&bien=3");
  assert.equal(response.status, 308);
  assert.equal(new URL(response.headers.get("location"), "http://localhost").pathname, "/douala/logpom-villa-4ch");
  assert.equal((await render("/douala/unknown-property")).status, 404);
});
test("event pages, navigation links and disabled collection are rendered without invented contacts", async () => {
  const event = await render("/evenements/conferences"); assert.equal(event.status, 200);
  const html = await event.text(); assert.match(html, /<title>Conférences en Afrique/);
  assert.match(html, /href="\/evenements\/mariages"/); assert.match(html, /href="\/logements"/);
  const contact = await render("/contact"); assert.equal(contact.status, 200);
  const body = await contact.text(); assert.match(body, /Inscriptions bientôt ouvertes/);
  assert.doesNotMatch(body, /href="https:\/\/wa\.me\/\d/);
});

test("booking starts at reservation even if query parameters attempt to bypass identity", async () => {
  const response = await render("/simulation-reservation?bien=3&step=5&identity=verified&paid=true");
  assert.equal(response.status, 200);
  const html = await response.text();
  for (const label of ["Réserver", "Compte", "Identité", "Paiement", "Confirmation"]) assert.ok(html.includes(label));
  assert.match(html, /Simulation · réservations non ouvertes/);
  assert.match(html, /Continuer vers le compte/);
  assert.doesNotMatch(html, /hote@example.invalid/);
  assert.doesNotMatch(html, /Votre séjour est confirmé dans la simulation/);
});

test("traveler entry and early identity routes are accessible without leaking confirmation data", async () => {
  const traveler = await render("/mes-simulations"); assert.equal(traveler.status, 200);
  assert.match(await traveler.text(), /Vérifier mon identité dès maintenant/);
  const identity = await render("/verifier-identite"); assert.equal(identity.status, 200);
  const html = await identity.text();
  assert.match(html, /Créer votre compte voyageur/);
  assert.doesNotMatch(html, /hote@example.invalid/);
  assert.doesNotMatch(html, /Votre identité est vérifiée/);
  const property = await render("/douala/logpom-villa-4ch");
  assert.match(await property.text(), />Réserver<\/button>/);
});

test("hotel programme route includes metadata, pilot notice, application and navigation links", async () => {
  const response = await render('/hotels-partenaires'); assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Hôtels partenaires[^<]*KasAaf<\/title>/);
  assert.ok(html.includes(`href="${SITE}/hotels-partenaires"`));
  for (const value of ['Vos chambres disponibles', 'Conditions du programme pilote', 'Candidature hôtel partenaire', 'Remplir avec un hôtel fictif', 'hotel-contactConsent', 'hotel-dataConsent', 'Aucun agent n’est notifié']) assert.ok(html.includes(value), value);
  assert.match(html, /href="#candidature-hotel"/);
  assert.match(html, /href="\/confidentialite"/);
  assert.match(html, /<details class="hp-nav-menu"[\s\S]*?href="\/hotels-partenaires"/);
  assert.match(html, /<footer[\s\S]*?href="\/hotels-partenaires"/);
  const groups = await (await render('/groupes')).text();
  assert.ok(groups.includes('Besoin de plusieurs chambres ?'));
  assert.ok(groups.includes('Découvrir les hôtels partenaires'));
});


test("Partners exposes the hotel application directly, without a hidden tab", async () => {
  const html = await (await render('/partenaires')).text();
  assert.match(html, /id="candidature-hotel"/);
  assert.match(html, /id="hotel-name"/);
  assert.match(html, /Envoyer ma candidature/);
  assert.match(html, /href="#candidature-hotel"/);
});

test('concierge route and services render with demo disclosure and locked guide before confirmation', async () => {
  const response = await render('/conciergerie'); assert.equal(response.status,200);
  const html = await response.text();
  assert.match(html, /<title>Conciergerie/);
  assert.match(html, /id="demande-conciergerie"/);
  assert.match(html, /Assistance au visa électronique/);
  assert.match(html, /aucun envoi à KasAaf/);
  assert.match(html, /href="\/conciergerie"/);
  const listing = await (await render('/douala/logpom-villa-4ch')).text();
  assert.match(listing, /Guide disponible après paiement/);
  assert.doesNotMatch(listing, /Guide débloqué/);
  const booking = await (await render('/simulation-reservation')).text();
  assert.match(booking, /Recevoir mon devis personnalisé/);
  assert.match(booking, /Les cinq étapes de réservation/);
});
