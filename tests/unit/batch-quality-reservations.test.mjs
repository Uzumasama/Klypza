import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activatePendingDownload,
  checkDownloadAllowance,
  createPendingDownload,
} from '../../cloudflare/worker.mjs';

const sqlite = await import('node:sqlite').catch(() => null);

test('five videos with two qualities each can be previewed but only five transfers can start', {
  skip: !sqlite && 'Node SQLite is unavailable',
}, async t => {
  const db = new sqlite.DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`
    CREATE TABLE download_batches (id TEXT PRIMARY KEY, user_id TEXT, max_videos INTEGER);
    CREATE TABLE pending_downloads (
      id TEXT PRIMARY KEY, user_id TEXT, batch_id TEXT, platform TEXT,
      source_url TEXT, title TEXT, status TEXT, expires_at INTEGER
    );
    CREATE TABLE usage_events (
      id TEXT PRIMARY KEY, user_id TEXT, batch_id TEXT, usage_date TEXT,
      platform TEXT, source_url TEXT, title TEXT
    );
    INSERT INTO download_batches VALUES ('batch-1', 'user-1', 5);
  `);
  const user = { id: 'user-1', plan: 'weekly' };
  const env = { KLYPZA_DB: {
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async first() { return db.prepare(sql).get(...values) ?? null; },
            async run() {
              const result = db.prepare(sql).run(...values);
              return { meta: { changes: Number(result.changes) } };
            },
          };
        },
      };
    },
  } };
  const reservations = [];

  for (let video = 1; video <= 5; video += 1) {
    assert.deepEqual(await checkDownloadAllowance(user, env, 'batch-1'), { ok: true });
    for (let quality = 1; quality <= 2; quality += 1) {
      const id = await createPendingDownload(
        user, env, 'TikTok', `https://www.tiktok.com/@qa/video/${video}`, 'Test', 'batch-1',
      );
      assert.ok(id, `video ${video}, quality ${quality} should have a reservation`);
      reservations.push(id);
    }
  }

  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM pending_downloads').get().n, 10);
  assert.equal((await checkDownloadAllowance(user, env, 'batch-1')).error, 'batch_limit_reached');
  assert.equal(await createPendingDownload(user, env, 'TikTok', 'https://www.tiktok.com/@qa/video/6', 'Test', 'batch-1'), null);

  for (const id of reservations.filter((_, index) => index % 2 === 0)) {
    assert.equal(await activatePendingDownload(user, env, id), true);
  }
  assert.equal(await activatePendingDownload(user, env, reservations[1]), false);
});

test('the final daily credit still allows all qualities of one preview', {
  skip: !sqlite && 'Node SQLite is unavailable',
}, async t => {
  const db = new sqlite.DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`
    CREATE TABLE download_batches (id TEXT PRIMARY KEY, user_id TEXT, max_videos INTEGER);
    CREATE TABLE pending_downloads (
      id TEXT PRIMARY KEY, user_id TEXT, batch_id TEXT, platform TEXT,
      source_url TEXT, title TEXT, status TEXT, expires_at INTEGER
    );
    CREATE TABLE usage_events (
      id TEXT PRIMARY KEY, user_id TEXT, batch_id TEXT, usage_date TEXT,
      platform TEXT, source_url TEXT, title TEXT
    );
    INSERT INTO download_batches VALUES ('batch-1', 'user-1', 5);
  `);
  const day = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < 24; i += 1) {
    db.prepare('INSERT INTO usage_events VALUES (?,?,?,?,?,?,?)')
      .run('used-' + i, 'user-1', 'previous', day, 'TikTok', 'https://example.test/' + i, 'Used');
  }
  const env = { KLYPZA_DB: {
    prepare(sql) {
      return {
        bind(...values) {
          return {
            async first() { return db.prepare(sql).get(...values) ?? null; },
            async run() {
              const result = db.prepare(sql).run(...values);
              return { meta: { changes: Number(result.changes) } };
            },
          };
        },
      };
    },
  } };
  const user = { id: 'user-1', plan: 'weekly' };
  const source = 'https://www.tiktok.com/@qa/video/last';
  const first = await createPendingDownload(user, env, 'TikTok', source, 'Test', 'batch-1');
  const second = await createPendingDownload(user, env, 'TikTok', source, 'Test', 'batch-1');
  assert.ok(first);
  assert.ok(second);
  assert.equal(await activatePendingDownload(user, env, first), true);
  assert.equal(await activatePendingDownload(user, env, second), false);
});
