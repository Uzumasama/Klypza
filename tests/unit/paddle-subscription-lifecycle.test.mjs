import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { sqliteBinding } from '../fixtures/sqlite-binding.mjs';
import worker from '../../cloudflare/worker.mjs';

const sqlite = await import('node:sqlite').catch(() => null);

test('Weekly checkout activates access and cancellation remains active until effective', {
  skip: !sqlite && 'Node SQLite is unavailable',
}, async t => {
  const db = new sqlite.DatabaseSync(':memory:');
  t.after(() => db.close());
  for (const fixture of ['account-lifecycle.sql', 'paddle-lifecycle.sql']) {
    db.exec(readFileSync(new URL('../fixtures/' + fixture, import.meta.url), 'utf8'));
  }
  db.exec(`
    INSERT INTO users(id,email,password_hash,password_salt)
      VALUES('qa','qa@example.invalid','fixture','fixture');
    INSERT INTO payment_orders(id,user_id,plan,amount_minor,currency,provider,provider_reference)
      VALUES('order','qa','weekly',100,'USD','paddle','txn_fixture');
  `);
  const secret = 'fixture-only';
  const env = {
    KLYPZA_DB: sqliteBinding(db),
    PADDLE_ENV: 'sandbox',
    PADDLE_WEBHOOK_SECRET: secret,
    PADDLE_WEEKLY_PRICE_ID: 'price_weekly_fixture',
  };
  const now = Date.now();
  const period = { starts_at: new Date(now).toISOString(), ends_at: new Date(now + 604800000).toISOString() };
  const custom = { klypza_order_id: 'order', klypza_user_id: 'qa', klypza_plan: 'weekly' };
  const items = [{ price: { id: env.PADDLE_WEEKLY_PRICE_ID }, quantity: 1 }];
  const transaction = {
    id: 'txn_fixture', status: 'completed', currency_code: 'USD', subscription_id: 'sub_fixture',
    custom_data: custom, items, billing_period: period, details: { totals: { subtotal: '100' } },
  };
  const subscription = {
    id: 'sub_fixture', status: 'active', custom_data: custom, items, current_billing_period: period,
  };
  async function send(id, type, data, offset) {
    const body = JSON.stringify({ event_id: id, event_type: type, data, occurred_at: new Date(now + offset).toISOString() });
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = createHmac('sha256', secret).update(timestamp + ':' + body).digest('hex');
    const response = await worker.fetch(new Request('https://klypza.web.id/api/paddle/webhook', {
      method: 'POST', headers: { 'Paddle-Signature': 'ts=' + timestamp + ';h1=' + signature }, body,
    }), env);
    assert.equal(response.status, 200, await response.clone().text());
    return response.json();
  }
  const currentPlan = () => db.prepare("SELECT plan FROM users WHERE id='qa'").get().plan;
  const currentSubscription = () => db.prepare('SELECT status, scheduled_change_action FROM subscriptions').get();

  await send('payment', 'transaction.completed', transaction, 0);
  assert.equal(db.prepare('SELECT status FROM payment_orders').get().status, 'completed');
  assert.equal(currentPlan(), 'weekly');
  assert.equal(currentSubscription().status, 'active');
  assert.equal((await send('payment', 'transaction.completed', transaction, 0)).duplicate, true);

  await send('scheduled', 'subscription.updated', {
    ...subscription, scheduled_change: { action: 'cancel', effective_at: period.ends_at },
  }, 1000);
  assert.equal(currentSubscription().scheduled_change_action, 'cancel');
  assert.equal(currentSubscription().status, 'active');
  assert.equal(currentPlan(), 'weekly');

  await send('canceled', 'subscription.canceled', { ...subscription, status: 'canceled' }, 2000);
  assert.equal(currentSubscription().status, 'canceled');
  assert.equal(currentPlan(), 'free');

  await send('older-update', 'subscription.updated', subscription, 500);
  assert.equal(currentSubscription().status, 'canceled');
  assert.equal(currentPlan(), 'free');
});
