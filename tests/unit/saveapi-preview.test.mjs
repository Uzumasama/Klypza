import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchSaveApiPreview } from '../../cloudflare/worker.mjs';

test('video and YouTube previews recover from one gateway failure within one deadline', async t => {
  for (const endpoint of ['download', 'youtube/info']) {
    const url = new URL('https://api.saveapi.org/v1/' + endpoint);
    const gateway = new Response('Unavailable', { status: 502 });
    const responses = [gateway, Response.json({ success: true })];
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => responses.shift());
    assert.deepEqual(await (await fetchSaveApiPreview(url, 'test-key')).json(), { success: true });
    assert.equal(fetchMock.mock.callCount(), 2);
    assert.equal(fetchMock.mock.calls[0].arguments[1].signal, fetchMock.mock.calls[1].arguments[1].signal);
    assert.equal(gateway.bodyUsed, true);
    t.mock.restoreAll();
  }
});

test('preview honors provider throttling and stops after a second gateway failure', async t => {
  for (const [firstStatus, headers, expectedCalls] of [
    [429, { 'Retry-After': '30' }, 1],
    [503, { 'Retry-After': '30' }, 1],
    [401, {}, 1],
    [504, {}, 2],
  ]) {
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: firstStatus, headers }));
    const response = await fetchSaveApiPreview('https://api.saveapi.org/v1/download', 'test-key');
    assert.equal(response.status, firstStatus);
    assert.equal(fetchMock.mock.callCount(), expectedCalls);
    t.mock.restoreAll();
  }
});
