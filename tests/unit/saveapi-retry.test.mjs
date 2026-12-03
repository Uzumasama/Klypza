import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchSaveApiJson } from '../../cloudflare/worker.mjs';

test('SaveAPI retries one transient 502 response and returns the successful JSON response', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    if (calls === 1) return new Response(JSON.stringify({ success: false, error: { code: 'UPSTREAM_ERROR' } }), { status: 502 });
    return new Response(JSON.stringify({ success: true, medias: [{ type: 'video', ext: 'mp4', url: 'https://cdn.example/video.mp4' }] }), { status: 200 });
  };
  const result = await fetchSaveApiJson('https://api.saveapi.org/v1/download?url=https%3A%2F%2Fexample.com%2Fvideo', 'test-key');
  assert.equal(calls, 2);
  assert.equal(result.response.status, 200);
  assert.equal(result.data.success, true);
  assert.equal(result.data.medias[0].type, 'video');
});

test('SaveAPI retries a 504 provider response once', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return calls === 1
      ? new Response(JSON.stringify({ success: false, error: { code: 'UPSTREAM_TIMEOUT' } }), { status: 504 })
      : new Response(JSON.stringify({ success: true }), { status: 200 });
  };
  const result = await fetchSaveApiJson('https://api.saveapi.org/v1/download', 'test-key');
  assert.equal(calls, 2);
  assert.equal(result.data.success, true);
});

test('SaveAPI does not retry permanent client errors or rate limits', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  for (const status of [400, 401, 403, 429]) {
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      return new Response(JSON.stringify({ success: false, error: { code: status === 429 ? 'RATE_LIMITED' : 'INVALID_URL' } }), { status });
    };
    const result = await fetchSaveApiJson('https://api.saveapi.org/v1/download', 'test-key');
    assert.equal(calls, 1, 'HTTP ' + status + ' must not be retried');
    assert.equal(result.response.status, status);
  }
});

test('SaveAPI retries one transient network failure', async t => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    if (calls === 1) throw new TypeError('temporary network failure');
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  };
  const result = await fetchSaveApiJson('https://api.saveapi.org/v1/download', 'test-key');
  assert.equal(calls, 2);
  assert.equal(result.data.success, true);
});
