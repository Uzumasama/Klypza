import test from 'node:test';
import assert from 'node:assert/strict';
import { purgeExpiredPaidHistory } from '../../cloudflare/worker.mjs';

const sqlite = await import('node:sqlite').catch(() => null);

test('paid history cleanup skips empty accounts and preserves batches with pending downloads', {
  skip: !sqlite && 'Node SQLite is unavailable',
}, async t => {
  const db = new sqlite.DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`
    CREATE TABLE subscriptions(id, user_id, provider, status, current_period_end);
    CREATE TABLE downloads(user_id, created_at);
    CREATE TABLE credit_transactions(user_id, created_at);
    CREATE TABLE usage_events(user_id, usage_date, batch_id);
    CREATE TABLE download_batches(id, user_id, created_at);
    CREATE TABLE pending_downloads(batch_id);
    WITH RECURSIVE accounts(id) AS (
      SELECT 1 UNION ALL SELECT id + 1 FROM accounts WHERE id < 100
    )
    INSERT INTO subscriptions SELECT id, id, 'paddle', 'canceled', '2023-01-31' FROM accounts;
    INSERT INTO subscriptions VALUES
      (101, 101, 'paddle', 'canceled', '2023-02-28'),
      (102, 102, 'paddle', 'canceled', '2023-02-28');
    INSERT INTO downloads VALUES (101, '2023-02-01'), (101, '2023-03-01');
    INSERT INTO download_batches VALUES
      ('cleanable', 102, '2023-02-01'), ('reserved', 102, '2023-02-01');
    INSERT INTO pending_downloads VALUES ('reserved');
  `);
  let cleanupBatches = 0;
  const env = { KLYPZA_DB: {
    prepare(sql) {
      return { bind(...params) {
        const statement = db.prepare(sql);
        return {
          all: async () => ({ results: statement.all(...params) }),
          run: async () => statement.run(...params),
        };
      } };
    },
    async batch(statements) {
      cleanupBatches++;
      for (const statement of statements) await statement.run();
    },
  } };

  await purgeExpiredPaidHistory(env);
  assert.equal(cleanupBatches, 2);
  assert.deepEqual(db.prepare('SELECT created_at FROM downloads').all().map(row => row.created_at), ['2023-03-01']);
  assert.deepEqual(db.prepare('SELECT id FROM download_batches').all().map(row => row.id), ['reserved']);
  await purgeExpiredPaidHistory(env);
  assert.equal(cleanupBatches, 2);
});
