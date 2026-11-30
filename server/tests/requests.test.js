// M4 – Purchase and donation requests, and accepting / rejecting them.
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { ORG_BUSINESS, ORG_EDU, ORG_GREEN, STUDENT_UNVERIFIED, STUDENT_VERIFIED, adminToken, api, loginAs, resetData, startServer, stopServer } from './helpers.js';

const browse = async () => (await api('GET', '/api/listings')).body;

describe('M4 – requests', () => {
  before(startServer);
  after(stopServer);
  beforeEach(resetData);

  test('eligibility rules for requests', async () => {
    const listings = await browse();
    const donation = listings.find((l) => l.type === 'donation' && l.owner.name !== 'Green Build Co.');
    const sale = listings.find((l) => l.type === 'sale' && l.owner.name !== 'Green Build Co.');

    const business = await loginAs(ORG_GREEN);
    const notEdu = await api('POST', '/api/requests', { token: business, body: { listingId: donation.id, quantity: 1, purpose: 'We need these for our office.' } });
    assert.equal(notEdu.status, 403);
    assert.equal(notEdu.body.code, 'not-educational');

    const unverified = await loginAs(STUDENT_UNVERIFIED, undefined, { mode: 'student' });
    const blocked = await api('POST', '/api/requests', { token: unverified, body: { listingId: sale.id, quantity: 1 } });
    assert.equal(blocked.body.code, 'unverified');

    const owner = await loginAs(ORG_BUSINESS);
    const ownListing = listings.find((l) => l.owner.name === 'Al Noor Factory');
    const own = await api('POST', '/api/requests', { token: owner, body: { listingId: ownListing.id, quantity: 1, purpose: 'Testing own listing.' } });
    assert.equal(own.body.code, 'own');

    const admin = await adminToken();
    assert.equal((await api('POST', '/api/requests', { token: admin, body: { listingId: sale.id, quantity: 1 } })).status, 403);
    assert.equal((await api('POST', '/api/requests', { body: { listingId: sale.id, quantity: 1 } })).status, 401);
  });

  test('quantity and purpose validation', async () => {
    const listings = await browse();
    const donation = listings.find((l) => l.type === 'donation');
    const token = await loginAs(STUDENT_VERIFIED, undefined, { mode: 'student' });
    const zero = await api('POST', '/api/requests', { token, body: { listingId: donation.id, quantity: 0 } });
    assert.equal(zero.body.fields.quantity, 'Please enter a valid quantity.');
    const tooMany = await api('POST', '/api/requests', { token, body: { listingId: donation.id, quantity: donation.quantity + 1, purpose: 'For my graduation project.' } });
    assert.equal(tooMany.body.fields.quantity, 'Requested quantity exceeds available stock.');
    const shortPurpose = await api('POST', '/api/requests', { token, body: { listingId: donation.id, quantity: 1, purpose: 'short' } });
    assert.equal(shortPurpose.body.fields.purpose, 'Purpose must contain at least 10 characters.');
    const ok = await api('POST', '/api/requests', { token, body: { listingId: donation.id, quantity: 1, purpose: 'For my graduation project.' } });
    assert.equal(ok.status, 201);
    assert.equal(ok.body.request.type, 'donation');
    assert.equal(ok.body.request.status, 'pending');
  });

  test('seller accepts (stock goes down, contact shown) and rejects with a reason', async () => {
    const listings = await browse();
    const sale = listings.find((l) => l.type === 'sale' && l.owner.name === 'Al Noor Factory');
    const buyer = await loginAs(ORG_EDU);
    const r1 = (await api('POST', '/api/requests', { token: buyer, body: { listingId: sale.id, quantity: 2 } })).body.request;
    const r2 = (await api('POST', '/api/requests', { token: buyer, body: { listingId: sale.id, quantity: 1 } })).body.request;

    const seller = await loginAs(ORG_BUSINESS);
    const list = (await api('GET', '/api/seller/requests', { token: seller })).body;
    const shown = list.find((r) => r.id === r1.id);
    assert.ok(shown.requester.name && shown.listing.name);
    assert.equal(shown.contact, null, 'no contact before acceptance');

    const other = await loginAs(ORG_GREEN);
    assert.equal((await api('PATCH', `/api/seller/requests/${r1.id}/accept`, { token: other })).status, 403);

    const accepted = await api('PATCH', `/api/seller/requests/${r1.id}/accept`, { token: seller });
    assert.equal(accepted.status, 200);
    assert.equal(accepted.body.request.status, 'accepted');
    assert.ok(accepted.body.request.contact.email, 'contact after acceptance');
    const after1 = (await api('GET', `/api/listings/${sale.id}`)).body;
    assert.equal(after1.quantity, sale.quantity - 2);
    assert.equal((await api('PATCH', `/api/seller/requests/${r1.id}/accept`, { token: seller })).status, 409, 'only pending');

    const rejected = await api('PATCH', `/api/seller/requests/${r2.id}/reject`, { token: seller, body: { reason: 'Reserved for another buyer.' } });
    assert.equal(rejected.body.request.status, 'rejected');
    assert.equal(rejected.body.request.reason, 'Reserved for another buyer.');
  });

  test('accepting the whole stock makes the listing unavailable', async () => {
    const listings = await browse();
    const sale = listings.find((l) => l.type === 'sale' && l.owner.name === 'Al Noor Factory');
    const buyer = await loginAs(ORG_EDU);
    const r = (await api('POST', '/api/requests', { token: buyer, body: { listingId: sale.id, quantity: sale.quantity } })).body.request;
    const seller = await loginAs(ORG_BUSINESS);
    await api('PATCH', `/api/seller/requests/${r.id}/accept`, { token: seller });
    assert.equal((await api('GET', `/api/listings/${sale.id}`)).status, 410);
  });
});
