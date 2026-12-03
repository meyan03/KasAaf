import assert from 'node:assert/strict';
import test, { after } from 'node:test';
import { createServer } from 'vite';
const vite = await createServer({configFile:false,appType:'custom',server:{middlewareMode:true,hmr:false}});
after(() => vite.close());
const {emptyConcierge,conciergeErrors,conciergeSummary,canViewNeighborhood} = await vite.ssrLoadModule('/lib/concierge.ts');
const {newBookingSession,accountKey,mayPay} = await vite.ssrLoadModule('/lib/booking.ts');
test('quote validates required choices, consent and contact; summary is explicitly a demo', () => {
  assert.ok(conciergeErrors(emptyConcierge()).length >= 4);
  const draft = {...emptyConcierge(), services:['chef','visa'], date:'2099-12-12', email:'test@example.invalid', consent:true,reference:'CONC-DEMO-TEST'};
  assert.deepEqual(conciergeErrors(draft),[]);
  assert.ok(conciergeErrors({...draft,people:'0'}).length);
  assert.ok(conciergeErrors({...draft,services:['unknown']}).length);
  assert.ok(conciergeErrors({...draft,consent:false}).length);
  assert.match(conciergeSummary(draft), /Aucune demande envoyée/);
  assert.match(conciergeSummary(draft), /Chef cuisinier/);
});
test('guide requires verified account and matching confirmed reservation; quote never unlocks payment', () => {
  const base = {...newBookingSession(), concierge:{...emptyConcierge(),reference:'CONC-DEMO-TEST'}};
  assert.equal(canViewNeighborhood(base,3),false);
  assert.equal(mayPay(base,'2099-12-12','2099-12-15',2,4),false);
  const account = {firstName:'Amina',lastName:'Test',phone:'+237 6 00 00 00 00',email:'test@example.invalid'};
  const verified = {...base,account,smsFor:accountKey(account),identityFor:accountKey(account)};
  assert.equal(canViewNeighborhood(verified,3),false);
  const confirmed = {...verified,reservation:{listingId:3,id:'DEMO',payment:'card'}};
  assert.equal(canViewNeighborhood(confirmed,3),true);
  assert.equal(canViewNeighborhood(confirmed,4),false);
  assert.equal(canViewNeighborhood({...confirmed,identityFor:null},3),false);
});
