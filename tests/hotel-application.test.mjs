import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
const vite = await createServer({ configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false } });
after(() => vite.close());
const { hotelErrors, emptyHotelApplication, demoHotelApplication, hotelSummary } = await vite.ssrLoadModule('/lib/hotel-application.ts');
const { testProfiles } = await vite.ssrLoadModule('/lib/booking-phone.ts');
const valid = () => ({ ...demoHotelApplication(), contactConsent: true, dataConsent: true });
test('hotel application requires establishment, contact and both explicit consents', () => {
  const empty = hotelErrors(emptyHotelApplication());
  for (const key of ['name','category','district','rooms','minPrice','maxPrice','contact','role','phone','email','contactConsent','dataConsent']) assert.ok(empty[key], key);
  assert.deepEqual(Object.keys(hotelErrors(demoHotelApplication())).sort(), ['contactConsent','dataConsent']);
  assert.deepEqual(hotelErrors(valid()), {});
});
test('hotel application rejects invalid numbers, reversed prices, email and unsafe URL', () => {
  for (const rooms of ['0','-1','1.5','abc']) assert.ok(hotelErrors({...valid(), rooms}).rooms);
  assert.ok(hotelErrors({...valid(), maxPrice:'40000'}).maxPrice);
  assert.ok(hotelErrors({...valid(), email:'bad@'}).email);
  assert.ok(hotelErrors({...valid(), website:'javascript:alert(1)'}).website);
  assert.ok(hotelErrors({...valid(), city:'Paris'}).city);
  for (const p of testProfiles) assert.deepEqual(hotelErrors({...valid(), phone:p.phone}), {});
  assert.ok(hotelErrors({...valid(), phone:'+237 500000000'}).phone);
});
test('download summary is complete, labels simulation and handles WhatsApp choice', () => {
  const a = valid(); const text = hotelSummary(a,'HOT-TEST1234');
  for (const value of ['HOT-TEST1234','Hôtel Lagune Test','42','45000 – 75000 FCFA',a.email,a.phone,'aucun enregistrement serveur','Consentement données : Oui']) assert.ok(text.includes(value), value);
  assert.ok(text.includes(`WhatsApp : ${a.phone}`));
  assert.ok(hotelSummary({...a,sameWhatsapp:false,whatsapp:'+33 6 00 00 00 00'},'HOT-TEST').includes('WhatsApp : +33 6 00 00 00 00'));
});
