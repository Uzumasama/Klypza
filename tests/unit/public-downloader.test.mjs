import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../cloudflare/worker.mjs';

const env={SAVEAPI_KEY:'test-only-key'};
const ctx={waitUntil(){}};
const get=(path)=>worker.fetch(new Request('https://klypza.web.id'+path,{headers:{'CF-Connecting-IP':'203.0.113.10'}}),env,ctx);

test('homepage and public pages have no account journey',async()=>{
  const home=await get('/');
  assert.equal(home.status,200);
  const html=await home.text();
  assert.match(html,/countdown|10000/);
  assert.match(html,/Only save videos you own or have permission to download/);
  assert.doesNotMatch(html,/<a[^>]+href="\/(login|register|dashboard|plans)"/);
  const withAnalytics=await worker.fetch(new Request('https://klypza.web.id/'),{...env,CF_WEB_ANALYTICS_TOKEN:'a'.repeat(32)},ctx);
  assert.match(await withAnalytics.text(),/static\.cloudflareinsights\.com\/beacon\.min\.js/);
  for(const path of ['/about','/how-it-works','/faq','/supported-platforms','/privacy-policy','/terms','/copyright','/contact','/takedown']) assert.equal((await get(path)).status,200,path);
  for(const path of ['/login','/register','/dashboard','/plans']) assert.equal((await get(path)).status,302,path);
  assert.doesNotMatch(await (await get('/sitemap.xml')).text(),/\/plans/);
});

test('invalid public inputs stop before SaveAPI',async()=>{
  for(const [query,status] of [
    ['',400],
    ['url=garbage&platform=TikTok',400],
    ['url=https%3A%2F%2Fexample.com%2Fvideo%2F123&platform=TikTok',400],
    ['url=https%3A%2F%2Fwww.tiktok.com%2F%40name&platform=TikTok',422],
    ['url=https%3A%2F%2Fwww.tiktok.com%2F%40name%2Fvideo%2F123&platform=Instagram',400],
    ['url=https%3A%2F%2Fwww.tiktok.com%2F%40name%2Fvideo%2F123&url=https%3A%2F%2Fwww.tiktok.com%2F%40name%2Fvideo%2F456&platform=TikTok',400],
  ]) assert.equal((await get('/api/public/download?'+query)).status,status,query);
});

test('YouTube watch and shortened links require a direct Shorts URL',async()=>{
  for(const url of ['https://www.youtube.com/watch?v=CwmG_KOQa9Q','https://youtu.be/CwmG_KOQa9Q']){
    const response=await get('/api/public/download?platform=YouTube&url='+encodeURIComponent(url));
    assert.equal(response.status,422);
    assert.equal((await response.json()).error,'shorts_required');
  }
});

test('expired public file link does not fetch media',async()=>{
  const response=await get('/api/public/file?e=1');
  assert.equal(response.status,410);
});

test('parallel and cached previews reuse one SaveAPI request while preserving quality choices',async t=>{
  const { DatabaseSync }=await import('node:sqlite');
  const { sqliteBinding }=await import('../fixtures/sqlite-binding.mjs');
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const provider=t.mock.method(globalThis,'fetch',async url=>{
    const target=String(url);
    if(target.includes('/youtube/info')) return Response.json({success:true,data:{title:'Fixture',formats:[{quality:'720p'},{quality:'360p'}]}});
    if(target.includes('/youtube/create')) return Response.json({success:true,data:{url:'https://media.example.test/fixture.mp4'}});
    if(target==='https://media.example.test/fixture.mp4') return new Response(new Uint8Array([1,2,3]),{headers:{'content-type':'video/mp4','content-length':'3'}});
    throw new Error('Unexpected fetch '+target);
  });
  const localEnv={SAVEAPI_KEY:'test-only-key',KLYPZA_DB:sqliteBinding(db)};
  const path='/api/public/download?platform=YouTube&url='+encodeURIComponent('https://www.youtube.com/shorts/CwmG_KOQa9Q');
  const request=()=>new Request('https://klypza.web.id'+path,{headers:{'CF-Connecting-IP':'203.0.113.20'}});
  const [a,b]=await Promise.all([worker.fetch(request(),localEnv,ctx),worker.fetch(request(),localEnv,ctx)]);
  assert.equal(a.status,200);
  assert.equal(b.status,200);
  const first=await a.json();
  assert.deepEqual(first.items.map(i=>i.quality),['720p','360p']);
  assert.deepEqual((await b.json()).items.map(i=>i.quality),['720p','360p']);
  assert.equal((await worker.fetch(request(),localEnv,ctx)).status,200);
  assert.equal(provider.mock.callCount(),1);
  const file=await worker.fetch(new Request('https://klypza.web.id'+first.items[0].file,{headers:{'CF-Connecting-IP':'203.0.113.20'}}),localEnv,ctx);
  assert.equal(file.status,200);
  assert.match(file.headers.get('content-disposition'),/attachment/);
  assert.deepEqual([...new Uint8Array(await file.arrayBuffer())],[1,2,3]);
  assert.equal(provider.mock.callCount(),3);
});
