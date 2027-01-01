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
  for(const path of ['/login','/register','/dashboard','/reset-password']) {
    const retired=await get(path);
    assert.equal(retired.status,301,path);
    assert.equal(retired.headers.get('location'),'/',path);
  }
  const retiredPlans=await get('/plans');
  assert.equal(retiredPlans.status,301);
  assert.equal(retiredPlans.headers.get('location'),'/');
  assert.doesNotMatch(await (await get('/sitemap.xml')).text(),/\/plans/);
});

test('public information describes the current service and advertising',async()=>{
  for(const path of ['/about','/contact','/privacy-policy','/terms','/faq','/how-it-works','/supported-platforms','/site-policies','/copyright','/takedown']){
    const html=await (await get(path)).text();
    assert.doesNotMatch(html,/7-day trial|downloads per day|batch limit|Weekly is \$|Paddle checkout/i,path);
  }
  const privacy=await (await get('/privacy-policy')).text();
  assert.match(privacy,/Monetag and Adsterra/);
  assert.match(privacy,/https:\/\/adsterra\.com\/privacy-policy\//);
});

test('indexed help pages link to every platform and the download guide',async()=>{
  const platforms=await (await get('/supported-platforms')).text();
  for(const path of ['/pinterest-video-downloader','/instagram-reels-downloader','/facebook-reels-downloader','/tiktok-video-downloader','/youtube-shorts-downloader']){
    assert.match(platforms,new RegExp('href="'+path+'"'),path);
  }
  const how=await (await get('/how-it-works')).text();
  assert.match(how,/href="\/free-video-download-guide"/);
});

test('retired Paddle webhook cannot process billing events',async()=>{
  const response=await worker.fetch(new Request('https://klypza.web.id/api/paddle/webhook',{method:'POST',body:'{}'}),env,ctx);
  assert.equal(response.status,410);
  assert.equal((await response.json()).error,'gone');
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

test('invalid and expired requests keep actionable errors when the provider is unconfigured',async()=>{
  const unconfigured={};
  const request=path=>worker.fetch(new Request('https://klypza.web.id'+path),unconfigured,ctx);
  assert.equal((await request('/api/public/download?url=bad&platform=TikTok')).status,400);
  assert.equal((await request('/api/public/file?e=1')).status,410);
  const valid='https://www.tiktok.com/@user/video/1234567890123456789';
  assert.equal((await request('/api/public/download?platform=TikTok&url='+encodeURIComponent(valid))).status,503);
});

test('parallel and cached previews reuse one SaveAPI request while preserving quality choices',async t=>{
  const { DatabaseSync }=await import('node:sqlite');
  const { sqliteBinding }=await import('../fixtures/sqlite-binding.mjs');
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  let mediaResponse=()=>new Response(new Uint8Array([1,2,3]),{headers:{'content-type':'video/mp4','content-length':'3'}});
  const provider=t.mock.method(globalThis,'fetch',async url=>{
    const target=String(url);
    if(target.includes('/youtube/info')) return Response.json({success:true,data:{title:'Fixture',formats:[{quality:'720p'},{quality:'360p'}]}});
    if(target.includes('/youtube/create')) return Response.json({success:true,data:{url:'https://media.example.test/fixture.mp4'}});
    if(target==='https://media.example.test/fixture.mp4') return mediaResponse();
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
  const fragmentRequest=new Request('https://klypza.web.id'+path+encodeURIComponent('#another-fragment'),{headers:{'CF-Connecting-IP':'203.0.113.20'}});
  assert.equal((await worker.fetch(fragmentRequest,localEnv,ctx)).status,200);
  assert.equal(provider.mock.callCount(),1);
  const file=await worker.fetch(new Request('https://klypza.web.id'+first.items[0].file,{headers:{'CF-Connecting-IP':'203.0.113.20'}}),localEnv);
  assert.equal(file.status,200);
  assert.match(file.headers.get('content-disposition'),/attachment/);
  assert.deepEqual([...new Uint8Array(await file.arrayBuffer())],[1,2,3]);
  assert.equal(provider.mock.callCount(),3);
  for(const [body,status,headers] of [
    ['<html>Source unavailable</html>',200,{'content-type':'text/html; charset=utf-8'}],
    ['{}',200,{'content-type':'application/problem+json'}],
    [new Uint8Array([1,2]),206,{'content-type':'video/mp4'}],
    [null,200,{'content-length':'0'}]
  ]){
    mediaResponse=()=>new Response(body,{status,headers});
    const failure=await worker.fetch(new Request('https://klypza.web.id'+first.items[0].file,{headers:{'CF-Connecting-IP':'203.0.113.20'}}),localEnv,ctx);
    assert.equal(failure.status,502);
    assert.equal(failure.headers.get('content-disposition'),null);
    assert.equal((await failure.json()).error,'invalid_video_file');
  }
  const stats=[];
  const fileContext={waitUntil(promise){stats.push(promise)}};
  const download=()=>worker.fetch(new Request('https://klypza.web.id'+first.items[0].file,{
    headers:{'CF-Connecting-IP':'203.0.113.20'}
  }),localEnv,fileContext);

  for(const [bytes,length] of [
    [[1,2], '3'],
    [[1,2,3,4], '3'],
    [[], null]
  ]){
    const headers={'content-type':'video/mp4'};
    if(length!==null)headers['content-length']=length;
    mediaResponse=()=>new Response(new Uint8Array(bytes),{headers});
    const incomplete=await download();
    await assert.rejects(incomplete.arrayBuffer());
  }
  assert.equal(stats.length,0);

  mediaResponse=()=>new Response(new Uint8Array([1,2,3]),{headers:{'content-type':'video/mp4','content-length':'3'}});
  assert.equal((await (await download()).arrayBuffer()).byteLength,3);
  await Promise.all(stats);
  assert.equal(stats.length,1);
  assert.equal(db.prepare("SELECT successful_downloads FROM public_daily_stats WHERE platform='YouTube'").get().successful_downloads,1);


});


test('SEO landing pages expose distinct titles, descriptions, canonical URLs and sitemap entries',async()=>{
  const homepage=await (await get('/')).text();
  assert.doesNotMatch(homepage.match(/<meta name="description" content="[^"]+"/i)?.[0]||'',/batches/i);
  const pages=[
    ['/pinterest-video-downloader','Pinterest Video Downloader'],
    ['/instagram-reels-downloader','Instagram Reels Downloader'],
    ['/facebook-reels-downloader','Facebook Reels Downloader'],
    ['/tiktok-video-downloader','TikTok Video Downloader'],
    ['/youtube-shorts-downloader','YouTube Shorts Downloader'],
  ];
  const sitemap=await (await get('/sitemap.xml')).text();
  const titles=new Set();
  for(const [path,heading] of pages){
    const response=await get(path);
    assert.equal(response.status,200,path);
    const html=await response.text();
    assert.match(html,new RegExp('<h1[^>]*>[^<]*'+heading,'i'),path);
    const title=html.match(/<title>([^<]+)<\/title>/i)?.[1];
    assert.ok(title,path+' title');
    assert.ok(!titles.has(title),path+' duplicate title');
    titles.add(title);
    assert.match(html,/<meta\s+name="description"\s+content="[^"]+"/i,path);
    assert.ok(html.includes('https://klypza.web.id'+path),path+' canonical');
    assert.ok(sitemap.includes('https://klypza.web.id'+path),path+' sitemap');
  }
});

test('concurrent public requests enforce the rate limit before upstream processing',async t=>{
  const {DatabaseSync}=await import('node:sqlite');
  const {sqliteBinding}=await import('../fixtures/sqlite-binding.mjs');
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  let upstream=0;
  t.mock.method(globalThis,'fetch',async()=>{
    upstream++;
    return Response.json({success:true,data:{title:'Load fixture',formats:[{quality:'720p'}]}});
  });
  const env={SAVEAPI_KEY:'isolated-fixture',KLYPZA_DB:sqliteBinding(db)};
  const url='https://klypza.web.id/api/public/download?platform=YouTube&url='+encodeURIComponent('https://www.youtube.com/shorts/abcdefghijk');
  const responses=await Promise.all(Array.from({length:40},()=>worker.fetch(new Request(url,{headers:{'CF-Connecting-IP':'203.0.113.44'}}),env)));
  assert.equal(responses.filter(r=>r.status===200).length,20);
  assert.equal(responses.filter(r=>r.status===429).length,20);
  assert.equal(upstream,1);
});

test('parallel page views count a daily visitor once without storing raw IP',async t=>{
  const {DatabaseSync}=await import('node:sqlite');
  const {sqliteBinding}=await import('../fixtures/sqlite-binding.mjs');
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const env={SAVEAPI_KEY:'visitor-fixture',KLYPZA_DB:sqliteBinding(db)};
  const pending=[];
  const context={waitUntil(p){pending.push(p)}};
  await Promise.all(Array.from({length:30},()=>worker.fetch(new Request('https://klypza.web.id/',{headers:{'CF-Connecting-IP':'203.0.113.45'}}),env,context)));
  await Promise.all(pending);
  assert.equal(db.prepare("SELECT SUM(visitors) AS n FROM public_daily_stats").get().n,1);
  const rows=db.prepare('SELECT visitor_hash FROM public_daily_visitors').all();
  assert.equal(rows.length,1);
  assert.match(rows[0].visitor_hash,/^[a-f0-9]{64}$/);
});

test('file errors provide a recovery page for browser navigation and JSON for API clients',async()=>{
  const url='https://klypza.web.id/api/public/file?e=1&u='+encodeURIComponent('<script>alert(1)</script>');
  const html=await worker.fetch(new Request(url,{headers:{accept:'text/html'}}),env);
  assert.equal(html.status,410);
  assert.match(html.headers.get('content-type'),/text\/html/);
  assert.match(html.headers.get('x-robots-tag'),/noindex/);
  const body=await html.text();
  assert.match(body,/Back to downloader/);
  assert.doesNotMatch(body,/<script>alert/);
  const json=await worker.fetch(new Request(url,{headers:{accept:'application/json'}}),env);
  assert.equal(json.status,410);
  assert.equal((await json.json()).error,'expired');
});

test('unknown public pages return a real 404 with recovery links while APIs remain JSON',async()=>{
  const env={ASSETS:{fetch:async()=>new Response('missing asset',{status:404})}};
  const response=await worker.fetch(new Request('https://klypza.web.id/missing-page',{headers:{accept:'text/html'}}),env);
  assert.equal(response.status,404);
  assert.match(response.headers.get('content-type'),/text\/html/);
  assert.match(await response.text(),/Open video downloader/);
  const api=await worker.fetch(new Request('https://klypza.web.id/api/missing',{headers:{accept:'text/html'}}),env);
  assert.equal(api.status,404);
  assert.equal((await api.json()).error,'not_found');
});

test('incomplete public video links and unusual ports never reach SaveAPI',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>{throw new Error('Unexpected provider call')});
  for(const [platform,url] of [
    ['TikTok','https://vt.tiktok.com/'],
    ['TikTok','https://vm.tiktok.com/'],
    ['Instagram','https://www.instagram.com/reel/'],
    ['Instagram','https://www.instagram.com/reels/'],
    ['Facebook','https://www.facebook.com/reel/'],
    ['Facebook','https://www.facebook.com/share/r/'],
    ['Facebook','https://fb.watch/'],
    ['Pinterest','https://pin.it/']
  ]){
    const response=await get('/api/public/download?platform='+platform+'&url='+encodeURIComponent(url));
    assert.equal(response.status,422,url);
    assert.equal((await response.json()).error,'incomplete_video_url');
  }
  const response=await get('/api/public/download?platform=TikTok&url='+encodeURIComponent('https://www.tiktok.com:8443/@name/video/123'));
  assert.equal(response.status,400);
  assert.equal(fetch.mock.callCount(),0);
});

test('complete Instagram share links reach the provider and return one video',async t=>{
  const {DatabaseSync}=await import('node:sqlite');
  const {sqliteBinding}=await import('../fixtures/sqlite-binding.mjs');
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const source='https://www.instagram.com/share/BpPggcI8dP';
  const upstream=t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(new URL(url).searchParams.get('url'),source);
    return Response.json({success:true,data:{title:'Fixture',video_url:'https://media.example.test/video.mp4'}});
  });
  const request=new Request('https://klypza.web.id/api/public/download?platform=Instagram&url='+encodeURIComponent(source),{headers:{'CF-Connecting-IP':'203.0.113.49'}});
  const response=await worker.fetch(request,{SAVEAPI_KEY:'share-fixture',KLYPZA_DB:sqliteBinding(db)});
  assert.equal(response.status,200);
  assert.equal((await response.json()).items.length,1);
  assert.equal(upstream.mock.callCount(),1);
});
