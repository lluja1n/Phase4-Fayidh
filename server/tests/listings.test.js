// M2 – Browse, search, filters, listing details, and admin listing moderation.
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { ORG_BUSINESS, adminToken, api, loginAs, resetData, startServer, stopServer } from './helpers.js';

describe('M2 – browse and moderation', () => {
  before(startServer);
  after(stopServer);
  beforeEach(resetData);

  test('browse shows only available listings from active sellers, with the owner name', async () => {
    const res = await api('GET', '/api/listings');
    assert.equal(res.status, 200);
    assert.ok(res.body.length > 0);
    for (const l of res.body) {
      assert.equal(l.status, 'available');
      assert.ok(l.quantity > 0);
      assert.equal(l.owner.status, 'active');
      assert.ok(l.owner.name);
      assert.equal(l.owner.email, undefined, 'no private owner data in public lists');
    }
  });

  test('search and filters', async () => {
    const all = (await api('GET', '/api/listings')).body;
    const word = all[0].name.split(' ')[0];
    const searched = (await api('GET', `/api/listings?q=${encodeURIComponent(word.toLowerCase())}`)).body;
    assert.ok(searched.length >= 1 && searched.every((l) => (l.name + l.description).toLowerCase().includes(word.toLowerCase())));
    const donations = (await api('GET', '/api/listings?type=donation')).body;
    assert.ok(donations.length && donations.every((l) => l.type === 'donation'));
    const none = (await api('GET', '/api/listings?q=zzzz-no-match')).body;
    assert.deepEqual(none, []);
    const cat = all[0].categoryId;
    assert.ok((await api('GET', `/api/listings?categoryId=${cat}`)).body.every((l) => l.categoryId === cat));
    assert.equal((await api('GET', '/api/listings?categoryId=bad')).status, 400);
  });

  test('details: visible listing works, removed listing says no longer available', async () => {
    const visible = (await api('GET', '/api/listings')).body[0];
    assert.equal((await api('GET', `/api/listings/${visible.id}`)).status, 200);
    const removed = (await api('GET', '/api/admin/listings', { token: await adminToken() })).body.find((l) => l.status === 'removed');
    assert.equal((await api('GET', `/api/listings/${removed.id}`)).status, 410);
    assert.equal((await api('GET', '/api/listings/not-an-id')).status, 404);
  });

  test('admin sees all listings (including removed), searches by seller, and removes one', async () => {
    const token = await adminToken();
    const all = (await api('GET', '/api/admin/listings', { token })).body;
    assert.ok(all.some((l) => l.status === 'removed'));
    const bySeller = (await api('GET', '/api/admin/listings?q=al%20noor', { token })).body;
    assert.ok(bySeller.length && bySeller.every((l) => l.owner.name === 'Al Noor Factory'));

    const target = all.find((l) => l.status === 'available');
    const details = await api('GET', `/api/admin/listings/${target.id}`, { token });
    assert.ok(details.body.owner.email, 'admin sees the seller contact');
    const removed = await api('PATCH', `/api/admin/listings/${target.id}/remove`, { token });
    assert.equal(removed.status, 200);
    assert.equal((await api('PATCH', `/api/admin/listings/${target.id}/remove`, { token })).status, 409);
    const browse = (await api('GET', '/api/listings')).body;
    assert.ok(!browse.some((l) => l.id === target.id), 'removed listing is hidden from buyers');
  });

  test('only admins can use admin listing routes', async () => {
    assert.equal((await api('GET', '/api/admin/listings')).status, 401);
    assert.equal((await api('GET', '/api/admin/listings', { token: await loginAs(ORG_BUSINESS) })).status, 403);
  });
});
