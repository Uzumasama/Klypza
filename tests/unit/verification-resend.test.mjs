import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../cloudflare/worker.mjs';

test('verification cooldown is reported only to the owner of the account', async () => {
  const origin = 'https://klypza.web.id';
  for (const viewer of ['owner', 'other', null]) {
    const database = {
      prepare(sql) {
        return {
          bind() {
            return {
              async first() {
                if (sql.includes('FROM sessions')) return { id: viewer };
                if (sql.includes('FROM email_verification_tokens')) return { created_at: new Date().toISOString() };
                if (sql.includes('FROM users WHERE email=')) return { id: 'owner', email: 'qa@example.invalid', email_verified: 0 };
                throw new Error('Unexpected database query');
              },
            };
          },
        };
      },
    };
    const headers = { origin, 'content-type': 'application/json' };
    if (viewer) headers.cookie = 'klypza_session=' + 'a'.repeat(43);
    const request = new Request(origin + '/api/auth/resend-verification', {
      method: 'POST',
      headers,
      body: JSON.stringify({ email: 'qa@example.invalid' }),
    });
    const response = await worker.fetch(request, { KLYPZA_DB: database });
    assert.equal(response.status, viewer === 'owner' ? 429 : 200);
    assert.equal(response.headers.get('Retry-After'), viewer === 'owner' ? '60' : null);
    const data = await response.json();
    if (viewer === 'owner') assert.equal(data.error, 'verification_cooldown');
    else assert.equal(data.ok, true);
  }
});
