// M5 – Admin: dashboard numbers, users, suspend / reactivate, categories.
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { ORG_BUSINESS, ORG_GREEN, PASSWORD, adminToken, api, loginAs, resetData, startServer, stopServer } from './helpers.js';

describe('M5 – admin', () => {
  before(startServer);
  after(stopServer);
  beforeEach(resetData);

  test('admin routes are closed to everyone else', async () => {
    assert.equal((await api('GET', '/api/admin/users')).status, 401);
    assert.equal((await api('GET', '/api/admin/users', { token: await loginAs(ORG_BUSINESS) })).status, 403);
    assert.equal((await api('POST', '/api/categories', { token: await loginAs(ORG_BUSINESS), body: { name: 'X' } })).status, 403);
  });

  test('dashboard numbers and user list with filters', async () => {
    const token = await adminToken();
    const stats = (await api('GET', '/api/admin/stats', { token })).body;
    for (const k of ['users', 'suspended', 'activeListings', 'removedListings', 'pendingRequests']) assert.equal(typeof stats[k], 'number', k);
    const users = (await api('GET', '/api/admin/users', { token })).body;
    assert.equal(users.length, stats.users);
    assert.ok(users.every((u) => u.role !== 'admin' && u.password === undefined));
    const students = (await api('GET', '/api/admin/users?role=student', { token })).body;
    assert.ok(students.length && students.every((u) => u.role === 'student'));
    const search = (await api('GET', '/api/admin/users?q=green', { token })).body;
    assert.ok(search.length === 1 && search[0].email === ORG_GREEN);
    const details = (await api('GET', `/api/admin/users/${search[0].id}`, { token })).body;
    assert.equal(typeof details.listingsCount, 'number');
  });

  test('suspend blocks login, hides listings and stops an open session; reactivate restores', async () => {
    const token = await adminToken();
    const sellerToken = await loginAs(ORG_GREEN);
    const user = (await api('GET', '/api/admin/users?q=green', { token })).body[0];
    const before = (await api('GET', '/api/listings')).body.filter((l) => l.owner.name === 'Green Build Co.').length;
    assert.ok(before > 0);

    assert.equal((await api('PATCH', `/api/admin/users/${user.id}/status`, { token, body: { status: 'banned' } })).status, 400);
    const suspended = await api('PATCH', `/api/admin/users/${user.id}/status`, { token, body: { status: 'suspended' } });
    assert.equal(suspended.body.user.status, 'suspended');
    assert.equal((await api('POST', '/api/auth/login', { body: { email: ORG_GREEN, password: PASSWORD } })).status, 403);
    assert.equal((await api('GET', '/api/seller/listings', { token: sellerToken })).status, 403, 'old token stops working');
    assert.equal((await api('GET', '/api/listings')).body.filter((l) => l.owner.name === 'Green Build Co.').length, 0);

    await api('PATCH', `/api/admin/users/${user.id}/status`, { token, body: { status: 'active' } });
    assert.ok(await loginAs(ORG_GREEN));
    assert.equal((await api('GET', '/api/listings')).body.filter((l) => l.owner.name === 'Green Build Co.').length, before);
  });

  test('categories: add, no duplicates (any case), edit, cannot delete when in use', async () => {
    const token = await adminToken();
    const empty = await api('POST', '/api/categories', { token, body: { name: '  ' } });
    assert.equal(empty.body.fields.name, 'Category name is required.');
    const added = await api('POST', '/api/categories', { token, body: { name: 'Medical Supplies', description: 'Masks and gloves' } });
    assert.equal(added.status, 201);
    const dup = await api('POST', '/api/categories', { token, body: { name: 'medical supplies' } });
    assert.equal(dup.status, 409);
    const edited = await api('PUT', `/api/categories/${added.body.category.id}`, { token, body: { name: 'Medical Equipment' } });
    assert.equal(edited.body.category.name, 'Medical Equipment');

    const categories = (await api('GET', '/api/categories')).body;
    const used = categories.find((c) => c.name === 'Electronics');
    const inUse = await api('DELETE', `/api/categories/${used.id}`, { token });
    assert.equal(inUse.status, 409);
    assert.equal((await api('DELETE', `/api/categories/${added.body.category.id}`, { token })).status, 200);
  });
});