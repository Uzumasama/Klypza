import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../../cloudflare/worker.mjs';

const sqlite = await import('node:sqlite').catch(() => null);
const origin = 'https://klypza.web.id';

function sqliteBinding(db) {
  const prepare = (sql, params = []) => {
    const stmt = db.prepare(sql);
    return {
      bind: (...args) => prepare(sql, args),
      first: async () => stmt.get(...params),
      all: async () => ({ results: stmt.all(...params) }),
      run: async () => stmt.run(...params),
    };
  };
  return {
    prepare,
    async batch(statements) {
      db.exec('BEGIN');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

test('registration activates the trial only after a single-use email verification', {
  skip: !sqlite && 'Node SQLite is unavailable',
}, async t => {
  const db = new sqlite.DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../fixtures/account-lifecycle.sql', import.meta.url), 'utf8'));
  const env = { KLYPZA_DB: sqliteBinding(db), RESEND_API_KEY: 'fixture-only' };
  const credentials = { email: 'qa@example.invalid', password: crypto.randomUUID() };
  let verificationUrl;
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    assert.equal(url, 'https://api.resend.com/emails');
    const mail = JSON.parse(body);
    assert.deepEqual(mail.to, [credentials.email]);
    verificationUrl = mail.text.match(/https:\/\/[^\s]+/)[0];
    return Response.json({ id: 'fixture-email' });
  });
  const post = (path, payload) => worker.fetch(new Request(origin + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify(payload),
  }), env);

  const registration = await post('/api/auth/register', { ...credentials, name: 'QA Fixture' });
  assert.equal(registration.status, 201, await registration.clone().text());
  assert.equal((await registration.json()).pendingVerification, true);
  assert.ok(verificationUrl);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM subscriptions').get().n, 0);

  const verified = await worker.fetch(new Request(verificationUrl), env);
  assert.match(await verified.text(), /Your email address is verified/);
  const reusedLink = await worker.fetch(new Request(verificationUrl), env);
  assert.match(await reusedLink.text(), /expired or has already been used/);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM subscriptions').get().n, 1);

  const login = await post('/api/auth/login', credentials);
  assert.equal(login.status, 200, await login.clone().text());
  const cookie = login.headers.getSetCookie().map(value => value.split(';')[0]).join('; ');
  const account = await worker.fetch(new Request(origin + '/api/account', { headers: { cookie } }), env);
  assert.equal(account.status, 200, await account.clone().text());
  const data = await account.json();
  assert.equal(data.user.emailVerified, true);
  assert.equal(data.trial.status, 'active');
  assert.equal(data.quota.dailyLimit, 10);
  assert.equal(data.quota.maxBatch, 5);
});
