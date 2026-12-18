import test from 'node:test';
import assert from 'node:assert/strict';
import { activatePendingDownload, updatePendingDownloadTitle } from '../../cloudflare/worker.mjs';

function fakeDb(changes = 1) {
  let statement = '';
  let values = [];
  return {
    prepare(sql) {
      statement = sql;
      return {
        bind(...args) {
          values = args;
          return { async run() { return { meta: { changes } }; } };
        },
      };
    },
    inspect() { return { statement, values }; },
  };
}

test('activation counts transfers already in progress while leaving ready qualities available', async () => {
  const db = fakeDb(1);
  assert.equal(await activatePendingDownload(
    { id: 'user-1', plan: 'trial' },
    { KLYPZA_DB: db },
    'download-1',
  ), true);
  const { statement, values } = db.inspect();
  assert.equal((statement.match(/status IN \('pending','streaming'\)/g) || []).length, 2);
  assert.equal((statement.match(/id<>\?/g) || []).length, 2);
  assert.equal((statement.match(/\?/g) || []).length, values.length);
  assert.deepEqual(values.slice(0, 3), ['download-1', 'user-1', values[2]]);
});

test('activation returns false when the reservation no longer qualifies', async () => {
  const db = fakeDb(0);
  assert.equal(await activatePendingDownload(
    { id: 'user-1', plan: 'trial' },
    { KLYPZA_DB: db },
    'download-1',
  ), false);
});

test('pending download title update is limited to the owning user and ready reservations', async () => {
  const db = fakeDb(1);
  assert.equal(await updatePendingDownloadTitle(
    { id: 'user-1', plan: 'trial' },
    { KLYPZA_DB: db },
    'download-1',
    'A video title',
  ), true);
  const { statement, values } = db.inspect();
  assert.match(statement, /UPDATE pending_downloads SET title=\?/);
  assert.match(statement, /id=\? AND user_id=\? AND status='ready' AND expires_at>\?/);
  assert.deepEqual(values.slice(0, 3), ['A video title', 'download-1', 'user-1']);
  assert.equal((statement.match(/\?/g) || []).length, values.length);
});

test('pending download title update caps titles at 200 characters', async () => {
  const db = fakeDb(1);
  const title = 'x'.repeat(240);
  assert.equal(await updatePendingDownloadTitle(
    { id: 'user-1', plan: 'trial' },
    { KLYPZA_DB: db },
    'download-1',
    title,
  ), true);
  assert.equal(db.inspect().values[0].length, 200);
});

test('pending download title update returns false when the reservation is not eligible', async () => {
  const db = fakeDb(0);
  assert.equal(await updatePendingDownloadTitle(
    { id: 'user-1', plan: 'trial' },
    { KLYPZA_DB: db },
    'download-1',
    'A video title',
  ), false);
});
