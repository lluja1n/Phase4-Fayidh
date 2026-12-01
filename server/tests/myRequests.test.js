// M1 – My Requests: view own requests and cancel pending ones (FR 3.3.6).
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { ORG_EDU, STUDENT_VERIFIED, api, loginAs, resetData, startServer, stopServer } from './helpers.js';

describe('M1 – my requests', () => {
  before(startServer);
  after(stopServer);
  beforeEach(resetData);

  test('shows only my requests, with contact details only when accepted', async () => {
    const token = await loginAs(ORG_EDU);
    const res = await api('GET', '/api/users/me/requests', { token });
    assert.equal(res.status, 200);
    assert.ok(res.body.length > 0);
    for (const r of res.body) {
      assert.ok(r.listing && r.seller, 'listing and seller are included');
      if (r.status === 'accepted') assert.ok(r.contact?.email, 'contact after acceptance');
      else assert.equal(r.contact, null, 'no contact before acceptance');
    }
    const filtered = await api('GET', '/api/users/me/requests?status=accepted', { token });
    assert.ok(filtered.body.every((r) => r.status === 'accepted'));
  });

  test('cancel a pending request; other requests cannot be cancelled', async () => {
    const token = await loginAs(STUDENT_VERIFIED);
    const mine = (await api('GET', '/api/users/me/requests', { token })).body;
    const pending = mine.find((r) => r.status === 'pending');
    assert.ok(pending, 'seed data has a pending request');

    const other = await loginAs(ORG_EDU);
    const notMine = await api('PATCH', `/api/users/me/requests/${pending.id}/cancel`, { token: other });
    assert.equal(notMine.status, 403);

    const ok = await api('PATCH', `/api/users/me/requests/${pending.id}/cancel`, { token });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.request.status, 'cancelled');
    const twice = await api('PATCH', `/api/users/me/requests/${pending.id}/cancel`, { token });
    assert.equal(twice.status, 409);
  });

  test('requires login and a buyer account', async () => {
    assert.equal((await api('GET', '/api/users/me/requests')).status, 401);
    assert.equal((await api('PATCH', '/api/users/me/requests/000000000000000000000000/cancel', { token: await loginAs(STUDENT_VERIFIED) })).status, 404);
  });
});
