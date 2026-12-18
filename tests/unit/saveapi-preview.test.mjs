import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchSaveApiPreview, unreadableSaveApiPreview, saveApiError } from '../../cloudflare/worker.mjs';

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

test('preserves explicit retry instructions for unreadable preview rate limits', async () => {
  const date = 'Tue, 15 Dec 2026 00:00:00 GMT';
  const throttled = unreadableSaveApiPreview(new Response('<html>Busy</html>', {
    status: 429, headers: { 'Retry-After': date },
  }));
  assert.equal(throttled.status, 429);
  assert.equal(throttled.headers.get('Retry-After'), date);
  assert.equal((await throttled.json()).error, 'rate_limited');

  const unknownLimit = unreadableSaveApiPreview(new Response('Too many requests', { status: 429 }));
  assert.equal(unknownLimit.status, 429);
  assert.notEqual((await unknownLimit.json()).error, 'rate_limited');

  const invalid = unreadableSaveApiPreview(new Response('Not JSON', { status: 200 }));
  assert.equal(invalid.status, 502);
  assert.equal((await invalid.json()).error, 'bad_response');
});

test('maps SaveAPI provider failures to stable user-facing contracts', async () => {
  const cases = [
    [{ error: { code: 'INVALID_API_KEY' } }, 401, 502, 'invalid_api_key', /rejected the API key/],
    [{ error: { code: 'RATE_LIMITED' } }, 429, 429, 'rate_limited', /rate limit reached/],
    [{ error: { code: 'PRIVATE_CONTENT' } }, 200, 422, 'private_content', /private or unavailable/],
    [{ error: { code: 'UNSUPPORTED_PLATFORM' } }, 200, 400, 'unsupported_platform', /could not process this YouTube link/],
    [{ error: { code: 'INVALID_URL' } }, 400, 400, 'invalid_url', /public video or Shorts URL/],
  ];
  for (const [payload, upstreamStatus, expectedStatus, expectedCode, expectedMessage] of cases) {
    const response = saveApiError(payload, upstreamStatus);
    assert.equal(response.status, expectedStatus);
    const body = await response.json();
    assert.equal(body.error, expectedCode);
    assert.match(body.message, expectedMessage);
  }
});
