import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../cloudflare/worker.mjs';

test('legacy verification resend is unavailable to every visitor',async()=>{
  const response=await worker.fetch(new Request('https://klypza.web.id/api/auth/resend-verification',{method:'POST'}),{});
  assert.equal(response.status,410);
});
