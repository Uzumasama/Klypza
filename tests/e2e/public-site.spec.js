import { test, expect } from '@playwright/test';

const paths=['/','/about','/how-it-works','/faq','/supported-platforms','/contact','/privacy-policy','/terms','/copyright','/takedown'];

test('public site, metadata and retired account routes', async ({ page, request }) => {
  for (const path of paths) {
    const response=await page.goto(path);
    expect(response.status(),path).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://klypza.web.id'+path);
  }
  for (const path of ['/login','/register','/dashboard','/reset-password','/plans']) {
    const response=await request.get(path,{maxRedirects:0});
    expect(response.status(),path).toBe(301);
    expect(response.headers().location).toBe('/');
  }
  const sitemap=await (await request.get('/sitemap.xml')).text();
  expect(sitemap).not.toContain('/plans');
  for(const path of paths)expect(sitemap).toContain('https://klypza.web.id'+path);
});

test('platform guidance follows the selected downloader on mobile', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/tiktok-video-downloader');
  await expect(page.getByRole('heading',{level:1,name:'TikTok Video Downloader'})).toBeVisible();
  await expect(page.locator('#acceptedPattern')).toContainText('tiktok.com/@creator/video/');
  await page.getByRole('button',{name:'YouTube Shorts'}).click();
  await expect(page.locator('#selectedPlatform')).toHaveText('YouTube Shorts');
  await expect(page.locator('#acceptedPattern')).toContainText('youtube.com/shorts/VIDEO_ID');
  await expect(page.getByRole('button',{name:'YouTube Shorts'})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#videoUrl')).toBeVisible();
});

test('single link downloader and countdown without repeated processing', async ({ page }) => {
  let calls=0;
  let transfers=0;
  await page.clock.install();
  await page.route('**/api/public/file?**', route=>{
    transfers++;
    return route.fulfill({status:204});
  });
  await page.route('**/api/public/download?**', route=>{
    calls++;
    return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({platform:'YouTube',title:'Fixture video',items:[{quality:'720p',name:'fixture.mp4',file:'/api/public/file?fixture=1'}]})});
  });
  await page.goto('/');
  await expect(page.locator('#process')).toBeVisible();
  await expect(page.locator('#videoUrl')).toHaveCount(1);
  await page.locator('#process').click();
  await expect(page.locator('#status')).toContainText('Paste one public video link');
  expect(calls).toBe(0);
  await page.locator('#videoUrl').fill('https://www.youtube.com/shorts/CwmG_KOQa9Q');
  await page.locator('[data-platform="YouTube"]').click();
  await page.locator('#videoUrl').press('Enter');
  await expect(page.locator('#status')).toHaveText('Video ready.');
  const download=page.getByRole('button',{name:'Download 720p'});
  await download.click();
  await expect(page.locator('#status')).toContainText('10');
  await page.clock.runFor(9000);
  expect(transfers).toBe(0);
  await page.clock.runFor(1000);
  await expect.poll(()=>transfers).toBe(1);
  expect(calls).toBe(1);
});

test('responsive public layout', async ({ page }) => {
  for(const width of [390,768,1280]) {
    await page.setViewportSize({width,height:800});
    await page.goto('/');
    await expect(page.locator('.tool')).toBeVisible();
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+2);
    expect(overflow,`width ${width}`).toBe(false);
  }
});

test('public API rejects invalid inputs without a provider call',async ({ request })=>{
  for(const [query,status] of [
    ['url=bad&platform=TikTok',400],
    ['url=https%3A%2F%2Fexample.com%2Fvideo%2F123&platform=TikTok',400],
    ['url=https%3A%2F%2Fwww.tiktok.com%2F%40user&platform=TikTok',422],
    ['url=https%3A%2F%2Fwww.tiktok.com%2F%40user%2Fvideo%2F123&platform=Instagram',400],
  ]) expect((await request.get('/api/public/download?'+query)).status()).toBe(status);
  expect((await request.get('/api/public/file?e=1')).status()).toBe(410);
  expect((await request.post('/api/auth/register',{data:{}})).status()).toBe(410);
});

test('search landing pages expose canonical URLs and a platform preset', async ({ page, request }) => {
  const entries = [
    ['/pinterest-video-downloader', 'Pinterest'],
    ['/instagram-reels-downloader', 'Instagram'],
    ['/tiktok-video-downloader', 'TikTok'],
    ['/youtube-shorts-downloader', 'YouTube'],
  ];
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const [path, platform] of entries) {
    expect((await page.goto(path)).status()).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://klypza.web.id' + path);
    await expect(page.locator('[data-platform="' + platform + '"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#videoUrl')).toBeVisible();
    expect(sitemap).toContain('https://klypza.web.id' + path);
  }
  const oldGuide=await request.get('/unduh-video-gratis',{maxRedirects:0});
  expect(oldGuide.status()).toBe(301);
  expect(oldGuide.headers().location).toBe('/free-video-download-guide');
  expect((await page.goto('/free-video-download-guide')).status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'How to download videos for free' })).toBeVisible();
  expect(sitemap).toContain('https://klypza.web.id/free-video-download-guide');
  expect(sitemap).not.toContain('/unduh-video-gratis');
});

test('changing the input cancels a pending download and removes the old result', async ({page})=>{
  await page.clock.install();
  let transfers=0;
  await page.route('**/api/public/file?**',route=>{transfers++;return route.fulfill({status:204})});
  await page.route('**/api/public/download?**',route=>route.fulfill({
    contentType:'application/json',
    body:JSON.stringify({platform:'TikTok',title:'Fixture',items:[{file:'/api/public/file?fixture=1'}]})
  }));
  await page.goto('/');
  await page.locator('#videoUrl').fill('https://vt.tiktok.com/example/');
  await page.locator('#process').click();
  await page.getByRole('button',{name:'Download',exact:true}).click();
  await page.locator('#videoUrl').fill('https://vt.tiktok.com/another/');
  await expect(page.locator('#result')).toBeEmpty();
  await page.clock.runFor(11000);
  expect(transfers).toBe(0);
  await page.locator('#process').click();
  await expect(page.getByRole('button',{name:'Download',exact:true})).toBeVisible();
  await page.locator('[data-platform="Pinterest"]').click();
  await expect(page.locator('#result')).toBeEmpty();
});

test('cancel countdown preserves the result and permits a later download',async({page})=>{
  await page.clock.install();
  let transfers=0;
  let previews=0;
  await page.route('**/api/public/file?**',route=>{transfers++;return route.fulfill({status:204})});
  await page.route('**/api/public/download?**',route=>{
    previews++;
    return route.fulfill({contentType:'application/json',body:JSON.stringify({
      platform:'TikTok',items:[{file:'/api/public/file?fixture=1'}]
    })});
  });
  await page.goto('/');
  await page.locator('#videoUrl').fill('https://vt.tiktok.com/example/');
  await page.locator('#process').click();
  const download=page.getByRole('button',{name:'Download',exact:true});
  await download.click();
  await page.getByRole('button',{name:'Cancel download'}).click();
  await page.clock.runFor(11000);
  expect(transfers).toBe(0);
  await expect(download).toBeEnabled();
  await download.click();
  await page.clock.runFor(10000);
  await expect.poll(()=>transfers).toBe(1);
  expect(previews).toBe(1);
});

test('expired results stop before transfer and explain how to refresh',async({page})=>{
  await page.clock.install();
  let transfers=0;
  await page.route('**/api/public/file?**',route=>{transfers++;return route.fulfill({status:204})});
  await page.route('**/api/public/download?**',route=>route.fulfill({
    contentType:'application/json',
    body:JSON.stringify({platform:'TikTok',items:[{file:'/api/public/file?e=1'}]})
  }));
  await page.goto('/');
  await page.locator('#videoUrl').fill('https://vt.tiktok.com/example/');
  await page.locator('#process').click();
  await page.getByRole('button',{name:'Download',exact:true}).click();
  await expect(page.locator('#status')).toContainText('Select Process video to get a new link');
  await expect(page.locator('#process')).toBeFocused();
  await page.clock.runFor(11000);
  expect(transfers).toBe(0);
});

test('unreadable processing responses explain recovery and restore the form',async({page})=>{
  await page.route('**/api/public/download?**',route=>route.fulfill({
    status:502,contentType:'text/html',body:'<html>Gateway unavailable</html>'
  }));
  await page.goto('/');
  await page.locator('#videoUrl').fill('https://vt.tiktok.com/example/');
  await page.locator('#process').click();
  await expect(page.locator('#status')).toContainText('unreadable response');
  await expect(page.locator('#process')).toBeEnabled();
  await expect(page.locator('#videoUrl')).toBeEnabled();
  await expect(page.locator('#result')).toBeEmpty();
});

test('Monetag loads both supplied zones once while the downloader stays usable',async({page})=>{
  let requests=0;
  await page.route('https://nap5k.com/tag.min.js',route=>{
    requests++;
    return route.fulfill({contentType:'application/javascript',body:'window.fixtureZones=window.fixtureZones||[];window.fixtureZones.push(document.currentScript.dataset.zone);'});
  });
  await page.goto('/');
  await expect(page.getByRole('button',{name:'Enable sponsored messages'})).toHaveCount(0);
  await expect.poll(()=>page.evaluate(()=>[...(window.fixtureZones||[])].sort())).toEqual(['12250392','12312106']);
  expect(requests).toBeGreaterThanOrEqual(1);
  await expect(page.locator('#monetag-inpage')).toHaveAttribute('data-zone','12250392');
  await expect(page.locator('#monetag-secondary')).toHaveAttribute('data-zone','12312106');

  await expect(page.locator('#process')).toBeEnabled();
});

test('Adsterra banner initializes with the supplied zone and reserved dimensions',async({page})=>{
  await page.route('https://bellnewyork.org/22/942f25757d811f0dd3040f6a7bb790ba',route=>route.fulfill({
    contentType:'application/javascript',body:'window.fixtureBannerOptions=window.atOptions;'
  }));
  await page.goto('/');
  const options=await page.evaluate(()=>window.fixtureBannerOptions);
  expect(options).toMatchObject({key:'942f25757d811f0dd3040f6a7bb790ba',format:'iframe',width:300,height:250});
  await expect(page.locator('.banner-ad')).toContainText('Advertisement');
  expect(await page.locator('.banner-ad-frame').evaluate(el=>el.getBoundingClientRect().height)).toBe(250);
  await page.setViewportSize({width:320,height:800});
  const geometry=await page.evaluate(()=>{
    const banner=document.querySelector('.banner-ad').getBoundingClientRect();
    const tool=document.querySelector('.tool').getBoundingClientRect();
    const guide=document.querySelector('.info').getBoundingClientRect();
    return {left:banner.left,right:banner.right,width:banner.width,afterTool:banner.top>=tool.bottom+20,beforeGuide:banner.bottom<guide.top};
  });
  expect(geometry.width).toBe(300);
  expect(geometry.left).toBeGreaterThanOrEqual(0);
  expect(geometry.right).toBeLessThanOrEqual(320);
  expect(geometry.afterTool).toBe(true);
  expect(geometry.beforeGuide).toBe(true);

  await expect(page.locator('#process')).toBeEnabled();
});

test('downloader works while the Adsterra loader is still pending',async({page})=>{
  let release;
  const gate=new Promise(resolve=>{release=resolve});
  await page.route('https://bellnewyork.org/22/942f25757d811f0dd3040f6a7bb790ba',async route=>{
    await gate;
    await route.fulfill({contentType:'application/javascript',body:''});
  });
  await page.route('https://nap5k.com/tag.min.js',route=>route.fulfill({contentType:'application/javascript',body:''}));
  await page.route('**/api/public/download?**',route=>route.fulfill({
    contentType:'application/json',body:JSON.stringify({platform:'TikTok',title:'Fixture',items:[{file:'/api/public/file?fixture=1'}]})
  }));
  try{
    await page.goto('/',{waitUntil:'commit'});
    await page.locator('#videoUrl').fill('https://vt.tiktok.com/example/');
    await page.locator('#process').click();
    await expect(page.locator('#status')).toHaveText('Video ready.');
    await expect(page.getByRole('button',{name:'Download',exact:true})).toBeVisible();
  }finally{
    release();
  }
});

test('expired file navigation offers a usable route back to the downloader',async({page})=>{
  const response=await page.goto('/api/public/file?e=1');
  expect(response.status()).toBe(410);
  await expect(page.getByRole('heading',{name:'Download unavailable'})).toBeVisible();
  await page.getByRole('link',{name:'Back to downloader'}).click();
  await expect(page.locator('#videoUrl')).toBeVisible();
});

test('processing respects Retry-After without repeated requests',async({page})=>{
  await page.clock.install();
  let requests=0;
  await page.route('https://nap5k.com/tag.min.js',route=>route.fulfill({body:''}));
  await page.route('https://bellnewyork.org/**',route=>route.fulfill({body:''}));
  await page.route('**/api/public/download?**',route=>{
    requests++;
    return route.fulfill({status:429,headers:{'Retry-After':'30'},contentType:'application/json',body:JSON.stringify({message:'Too many requests. Please wait.'})});
  });
  await page.goto('/');
  await page.locator('#videoUrl').fill('https://vt.tiktok.com/example/');
  await page.locator('#process').click();
  await expect(page.locator('#status')).toContainText('Too many requests');
  await page.locator('#process').click();
  await expect(page.locator('#status')).toContainText('30 seconds');
  expect(requests).toBe(1);
  await page.clock.runFor(30000);
  await page.locator('#process').click();
  await expect.poll(()=>requests).toBe(2);
});

test('missing public page returns 404 and links back to the downloader',async({page})=>{
  const response=await page.goto('/missing-public-page');
  expect(response.status()).toBe(404);
  await expect(page.getByRole('heading',{name:'Page not found'})).toBeVisible();
  await page.getByRole('link',{name:'Open video downloader'}).click();
  await expect(page.locator('#videoUrl')).toBeVisible();
});

test('site policies are easy to reach and explain both advertising providers', async ({page, request}) => {
  await page.route('https://nap5k.com/**', route => route.fulfill({body:''}));
  await page.route('https://bellnewyork.org/**', route => route.fulfill({body:''}));
  await page.goto('/');
  await page.getByRole('navigation', {name:'Site policies'}).getByRole('link', {name:'Site Policies'}).click();
  await expect(page.getByRole('heading', {name:'Site Policies', exact:true})).toBeVisible();
  await page.getByRole('link', {name:'Read the Privacy Policy'}).click();
  await expect(page.getByRole('link', {name:'Monetag Privacy Policy'})).toBeVisible();
  await expect(page.getByRole('link', {name:'Adsterra Privacy Policy'})).toBeVisible();
  const sitemap=await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>https://klypza.web.id/site-policies</loc>');
});
