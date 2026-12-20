import test from 'node:test';
import assert from 'node:assert/strict';
import { mediaUpstreamError } from '../../cloudflare/worker.mjs';

test('upstream TLS failures suggest another quality after the reservation is cancelled', async () => {
  for (const status of [525, 526]) {
    const response = mediaUpstreamError(status);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), {
      error: 'upstream_tls_error',
      message: 'The video host could not establish a secure connection. Try another quality or try again later. No quota was deducted.',
    });
  }
});

test('other upstream failures retain their existing message', async () => {
  const response = mediaUpstreamError(503);
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), {
    error: 'upstream_error',
    message: 'Could not retrieve the file (status 503).',
  });
});
