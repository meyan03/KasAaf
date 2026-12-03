import assert from "node:assert/strict";
import test, { after } from "node:test";
import { createServer } from "vite";
import { PDFDocument } from "pdf-lib";

const vite = await createServer({ configFile: false, appType: "custom", server: { middlewareMode: true, hmr: false } });
after(() => vite.close());
const { sniffIdentityFormat, validateIdentityFile, IDENTITY_FILE_LIMIT, accountKey, validAccount, accountConfirmed, identityConfirmed, hostProjection, newBookingSession, mayPay, validStay } = await vite.ssrLoadModule("/lib/booking.ts");
const { testProfiles, phoneError, formatPhone, hostDemoPhone } = await vite.ssrLoadModule("/lib/booking-phone.ts");
const { hasVideoInput, identityInputsReady } = await vite.ssrLoadModule("/lib/booking-camera.ts");
const account = { firstName: "Amina", lastName: "Exemple", phone: "+237 6 00 00 00 00", email: "voyageur@example.invalid" };

test("SMS and identity are mandatory, account-bound and cannot be substituted by manual review", () => {
  const base = { ...newBookingSession(), account };
  assert.equal(validAccount(account), true);
  assert.equal(accountConfirmed(base), false);
  assert.equal(mayPay(base, "2099-12-18", "2099-12-24", 2, 4), false);
  const sms = { ...base, smsFor: accountKey(account) };
  assert.equal(identityConfirmed(sms), false);
  assert.equal(mayPay({ ...sms, reviewRequested: true }, "2099-12-18", "2099-12-24", 2, 4), false);
  const verified = { ...sms, identityFor: accountKey(account) };
  assert.equal(mayPay(verified, "2099-12-18", "2099-12-24", 2, 4), true);
  for (const field of ["firstName", "lastName", "phone", "email"]) {
    assert.equal(identityConfirmed({ ...verified, account: { ...account, [field]: "changed" } }), false);
  }
  assert.equal(mayPay(verified, "2099-12-24", "2099-12-18", 2, 4), false);
  assert.equal(mayPay(verified, "2099-12-18", "2099-12-24", 5, 4), false);
  assert.equal(validStay("2020-01-01", "2020-01-02", 1, 4), false);
  assert.equal(validStay("2099-02-30", "2099-03-04", 1, 4), false);
  assert.equal(validStay("2099-12-18", "2099-12-24", 0, 4), false);
  assert.equal(validStay("2099-12-18", "2099-12-24", 1.5, 4), false);
});

test("host projection never includes the full surname or documents; contacts require confirmation", () => {
  const verified = { ...newBookingSession(), account, smsFor: accountKey(account), identityFor: accountKey(account), document: "PRIVATE", face: "PRIVATE" };
  const before = hostProjection(verified);
  assert.deepEqual(before, { firstName: "Amina", lastInitial: "E.", badge: "Identité vérifiée", simulated: true, contacts: null });
  assert.equal(JSON.stringify(before).includes("PRIVATE"), false);
  assert.equal(JSON.stringify(before).includes("Exemple"), false);
  assert.equal(hostProjection(newBookingSession()), null);
  const after = hostProjection({ ...verified, reservation: { id: "DEMO-test" } });
  assert.deepEqual(after.contacts, { phone: account.phone, email: account.email });
  assert.equal("document" in after, false); assert.equal("face" in after, false);
});

test("extension and MIME cannot disguise PNG, executable content, empty or oversize files", async () => {
  assert.equal(sniffIdentityFormat(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), null);
  await assert.rejects(validateIdentityFile(new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "photo.jpg", { type: "image/jpeg" })), /Format réel/);
  await assert.rejects(validateIdentityFile(new File(["<script>alert(1)</script>"], "identity.pdf", { type: "application/pdf" })), /Format réel/);
  await assert.rejects(validateIdentityFile(new File([], "empty.pdf")), /non vide/);
  await assert.rejects(validateIdentityFile(new File([new Uint8Array(IDENTITY_FILE_LIMIT + 1)], "large.pdf")), /10 Mo/);
});

test("PDF content must parse: a fake header and EOF are insufficient", async () => {
  await assert.rejects(validateIdentityFile(new File(["%PDF-1.7\nnot-a-document\n%%EOF"], "fake.pdf")), /PDF illisible/);
  const pdf = await PDFDocument.create(); pdf.addPage();
  const bytes = await pdf.save();
  const result = await validateIdentityFile(new File([bytes], "document-with-wrong-extension.bin", { type: "" }));
  assert.equal(result.format, "pdf");
  assert.equal(result.size, bytes.length);
  await assert.rejects(validateIdentityFile(new File([bytes.subarray(0, 80)], "cut.pdf")), /PDF illisible/);
});

for (const profile of testProfiles) for (const source of ["camera", "phone-demo"]) {
  test(`${profile.firstName}: ${source}, mandatory identity before payment and hidden contacts`, () => {
    const s = { ...newBookingSession(), account: profile };
    assert.equal(validAccount(profile), true);
    assert.equal(mayPay(s, "2099-12-18", "2099-12-24", 2, 4), false);
    s.smsFor = accountKey(profile);
    assert.equal(identityInputsReady(true, true, false, false, null, false), false);
    assert.equal(identityInputsReady(true, false, false, false, source, false), false);
    assert.equal(identityInputsReady(true, true, true, false, source, false), false);
    assert.equal(identityInputsReady(true, true, false, false, source, false), true);
    // Capturing either way is insufficient: verification must finish successfully.
    assert.equal(mayPay(s, "2099-12-18", "2099-12-24", 2, 4), false);
    s.reviewRequested = true;
    assert.equal(mayPay(s, "2099-12-18", "2099-12-24", 2, 4), false);
    s.identityFor = accountKey(profile); s.reviewRequested = false;
    assert.equal(mayPay(s, "2099-12-18", "2099-12-24", 2, 4), true);
    assert.equal(hostProjection(s).contacts, null);
    s.reservation = { id: "DEMO-TEST" };
    assert.equal(hostProjection(s).contacts.phone, profile.phone);
    s.identityFor = null;
    assert.equal(hostProjection(s), null);
    assert.equal(mayPay(s, "2099-12-18", "2099-12-24", 2, 4), false);
  });
}
test("country-specific phone validation and French trunk prefix", () => {
  for (const p of testProfiles) assert.equal(phoneError(p.phone), "");
  for (const p of ["+225 010000000", "+225 01000000000", "+237 500000000", "+237 60000000", "+33 60000000"]) assert.ok(phoneError(p));
  assert.equal(formatPhone("+33", "06 00 00 00 00"), "+33 6 00 00 00 00");
  for (const [city, prefix] of [["Abidjan", "+225"], ["Douala", "+237"], ["Yaoundé", "+237"], ["Dakar", "+221"], ["Libreville", "+241"]]) assert.ok(hostDemoPhone(city).startsWith(prefix));
});
test("camera detection with camera, without camera, denied or unavailable", async () => {
  assert.equal(await hasVideoInput({ enumerateDevices: async () => [{kind: "videoinput"}] }), true);
  assert.equal(await hasVideoInput({ enumerateDevices: async () => [{kind: "audioinput"}] }), false);
  assert.equal(await hasVideoInput(undefined), false);
  await assert.rejects(hasVideoInput({ enumerateDevices: async () => { throw new DOMException("Denied", "NotAllowedError"); } }));
});
