// M1 – Accounts: sign up, activation, verification, log in, profile.
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { ADMIN, ORG_BUSINESS, ORG_SUSPENDED, PASSWORD, STUDENT_UNVERIFIED, api, loginAs, resetData, startServer, stopServer } from './helpers.js';

const newOrg = {
  name: 'Eastern Labs',
  orgType: 'educational',
  contactName: 'Huda Saleh',
  city: 'Khobar',
  email: 'huda@easternlabs.com',
  phone: '0551112222',
  password: 'Secure123',
};

describe('M1 – auth and profile', () => {
  before(startServer);
  after(stopServer);
  beforeEach(resetData);

  test('organization sign-up validates every field', async () => {
    const res = await api('POST', '/api/auth/register/organization', { body: { email: 'bad', password: 'short' } });
    assert.equal(res.status, 400);
    for (const field of ['name', 'orgType', 'contactName', 'city', 'email', 'phone', 'password']) assert.ok(res.body.fields[field], field);
  });

  test('duplicate email is rejected with 409', async () => {
    const res = await api('POST', '/api/auth/register/organization', { body: { ...newOrg, email: ORG_BUSINESS } });
    assert.equal(res.status, 409);
    assert.equal(res.body.fields.email, 'This email is already registered.');
  });

  test('organization must activate before logging in', async () => {
    const reg = await api('POST', '/api/auth/register/organization', { body: newOrg });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.user.status, 'pending');
    assert.equal(reg.body.user.password, undefined, 'password is never returned');

    const early = await api('POST', '/api/auth/login', { body: { email: newOrg.email, password: newOrg.password } });
    assert.equal(early.status, 403);
    assert.equal(early.body.code, 'not-activated');

    const bad = await api('POST', '/api/auth/activate/not-a-real-token');
    assert.equal(bad.status, 404);
    const ok = await api('POST', `/api/auth/activate/${reg.body.demoEmail.token}`);
    assert.equal(ok.status, 200);
    const again = await api('POST', `/api/auth/activate/${reg.body.demoEmail.token}`);
    assert.equal(again.status, 404, 'a link works only once');

    const login = await api('POST', '/api/auth/login', { body: { email: newOrg.email, password: newOrg.password } });
    assert.equal(login.status, 200);
    assert.ok(login.body.token);
  });

  test('student sign-up needs a university email, then verification', async () => {
    const student = { name: 'Nada Ali', university: 'King Saud University', email: 'nada@gmail.com', phone: '0553334444', password: 'Secure123' };
    const bad = await api('POST', '/api/auth/register/student', { body: student });
    assert.equal(bad.status, 400);
    assert.equal(bad.body.fields.email, 'Please use your university email.');

    const reg = await api('POST', '/api/auth/register/student', { body: { ...student, email: '441001@ksu.edu.sa' } });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.user.verified, false);
    const token = reg.body.token;

    const wrong = await api('POST', '/api/auth/verify-student', { token, body: { token: 'wrong' } });
    assert.equal(wrong.status, 400);
    const ok = await api('POST', '/api/auth/verify-student', { token, body: { token: reg.body.demoEmail.token } });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.user.verified, true);
  });

  test('wrong password, lockout after 5 tries, and suspended account', async () => {
    const wrong = await api('POST', '/api/auth/login', { body: { email: ORG_BUSINESS, password: 'Nope1234' } });
    assert.equal(wrong.status, 401);
    for (let i = 0; i < 3; i += 1) await api('POST', '/api/auth/login', { body: { email: ORG_BUSINESS, password: 'Nope1234' } });
    const locked = await api('POST', '/api/auth/login', { body: { email: ORG_BUSINESS, password: 'Nope1234' } });
    assert.equal(locked.status, 423);
    const stillLocked = await api('POST', '/api/auth/login', { body: { email: ORG_BUSINESS, password: PASSWORD } });
    assert.equal(stillLocked.status, 423, 'even the right password waits 15 minutes');

    const suspended = await api('POST', '/api/auth/login', { body: { email: ORG_SUSPENDED, password: PASSWORD } });
    assert.equal(suspended.status, 403);
    assert.equal(suspended.body.code, 'suspended');
  });

  test('each login page only accepts its own account type', async () => {
    const adminOnUser = await api('POST', '/api/auth/login', { body: { ...ADMIN } });
    assert.equal(adminOnUser.body.code, 'use-admin');
    const orgOnAdmin = await api('POST', '/api/auth/login', { body: { email: ORG_BUSINESS, password: PASSWORD, portal: 'admin' } });
    assert.equal(orgOnAdmin.body.code, 'not-admin');
    const studentAsOrg = await api('POST', '/api/auth/login', { body: { email: STUDENT_UNVERIFIED, password: PASSWORD, mode: 'organization' } });
    assert.equal(studentAsOrg.body.code, 'is-student');
  });

  test('me, profile update, and password change', async () => {
    const token = await loginAs(ORG_BUSINESS);
    assert.equal((await api('GET', '/api/auth/me')).status, 401, 'needs a token');
    const me = await api('GET', '/api/auth/me', { token });
    assert.equal(me.body.user.email, ORG_BUSINESS);

    const badPhone = await api('PUT', '/api/users/me', { token, body: { phone: '123' } });
    assert.equal(badPhone.status, 400);
    const updated = await api('PUT', '/api/users/me', { token, body: { description: 'Updated text', email: 'hacker@x.com', role: 'admin' } });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.user.description, 'Updated text');
    assert.equal(updated.body.user.email, ORG_BUSINESS, 'email cannot be changed');
    assert.equal(updated.body.user.role, 'organization', 'role cannot be changed');

    const wrongCurrent = await api('PUT', '/api/users/me/password', { token, body: { currentPassword: 'x', newPassword: 'NewPass123' } });
    assert.equal(wrongCurrent.status, 400);
    const changed = await api('PUT', '/api/users/me/password', { token, body: { currentPassword: PASSWORD, newPassword: 'NewPass123' } });
    assert.equal(changed.status, 200);
    assert.ok(await loginAs(ORG_BUSINESS, 'NewPass123'));
  });

  test('forgot password never reveals whether an email exists', async () => {
    const a = await api('POST', '/api/auth/forgot-password', { body: { email: ORG_BUSINESS } });
    const b = await api('POST', '/api/auth/forgot-password', { body: { email: 'nobody@nowhere.com' } });
    assert.equal(a.status, 200);
    assert.deepEqual(a.body, b.body);
  });
});
