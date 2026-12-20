import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../cloudflare/worker.mjs';

test('retired account routes do not create users, trials or sessions',async()=>{
  for(const path of ['/api/auth/register','/api/auth/login','/api/auth/verify-email','/api/account','/api/plans','/api/billing/checkout','/api/batch/start']){
    const response=await worker.fetch(new Request('https://klypza.web.id'+path,{method:'POST'}),{});
    assert.equal(response.status,410,path);
  }
});
