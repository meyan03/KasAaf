import assert from "node:assert/strict";
import test, { after } from "node:test";
import { createServer } from "vite";

const vite = await createServer({ configFile: false, appType: "custom", server: { middlewareMode: true, hmr: false } });
after(() => vite.close());
const { stayNights, auditEconomics, estimateStay, proofState } = await vite.ssrLoadModule("/lib/prototype.ts");

test("dates reject inverted, impossible and missing dates; UTC avoids DST distortion", () => {
  assert.equal(stayNights("2026-12-18", "2026-12-24"), 6);
  assert.equal(stayNights("2026-03-28", "2026-03-30"), 2);
  assert.equal(stayNights("2026-12-24", "2026-12-18"), 0);
  assert.equal(stayNights("2026-02-30", "2026-03-03"), 0);
  assert.equal(stayNights("", "2026-12-24"), 0);
});

const base = { nightly: 70000, nights: 5, commissionPercent: 15, contributionPercent: 50, audit: 60000, revalidation: 0, bookings: 10, hostContribution: 0, creditAfter: 0 };
test("audit scenarios cover costs in 8, 3 and 2 bookings, without treating revenue as contribution", () => {
  const central = auditEconomics(base);
  assert.equal(central.commission, 52500);
  assert.equal(central.contribution, 26250);
  assert.equal(central.bookingsToCover, 3);
  assert.equal(auditEconomics({ ...base, nightly: 45000, nights: 3, commissionPercent: 12 }).bookingsToCover, 8);
  assert.equal(auditEconomics({ ...base, nightly: 100000, nights: 6 }).bookingsToCover, 2);
  assert.equal(auditEconomics({ ...base, revalidation: 30000 }).bookingsToCover, 4);
});
test("hybrid host credit is a future expense and zero contribution never gives a payback", () => {
  const hybrid = auditEconomics({ ...base, hostContribution: 30000, creditAfter: 5, bookings: 5 });
  assert.equal(hybrid.initialExposure, 30000);
  assert.equal(hybrid.credit, 30000);
  assert.equal(hybrid.balance, 71250);
  assert.equal(auditEconomics({ ...base, contributionPercent: 0 }).bookingsToCover, null);
  assert.equal(auditEconomics({ ...base, audit: 0, revalidation: 0 }).apr, null);
  assert.equal(auditEconomics({ ...base, contributionPercent: 110 }), null);
  assert.equal(auditEconomics({ ...base, hostContribution: 80000 }), null);
});
test("booking estimate sums the separately rounded illustrative fees", () => {
  assert.deepEqual(estimateStay(68000, 6), { accommodation: 408000, service: 32640, processing: 8160, total: 448800 });
  assert.equal(estimateStay(68000, 0).total, 0);
});
test("proof without evidence is not verified and expired proof cannot remain monitored", () => {
  assert.equal(proofState({ evidence: false, checkedAt: "2026-09-01", validUntil: "2026-12-01" }, "2026-09-18"), "Déclaré");
  assert.equal(proofState({ evidence: true, checkedAt: "2026-08-01", validUntil: "2026-09-18", monitored: true }, "2026-09-18"), "À revalider");
  assert.equal(proofState({ evidence: true, checkedAt: "2026-09-01", validUntil: "2026-12-01", monitored: true }, "2026-09-18"), "Suivi");
});
test("each demo listing keeps a distinct single illustration and no completed audit", async () => {
  const { listings } = await vite.ssrLoadModule("/lib/listings.ts");
  assert.equal(new Set(listings.map((x) => x.photos[0])).size, listings.length);
  assert.ok(listings.every((x) => x.photos.length === 1 && x.verified === "Non réalisé"));
  for (const city of ["Douala", "Yaoundé", "Libreville", "Abidjan", "Dakar"]) assert.ok(listings.some((x) => x.city === city));
});
