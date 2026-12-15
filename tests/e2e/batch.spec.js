import { test, expect } from '@playwright/test';
import worker from '../../cloudflare/worker.mjs';

const origin = 'https://klypza.test';
const link = 'https://www.youtube.com/shorts/abcdefghijk';

test.beforeEach(async ({ page }) => {
  const response = await worker.fetch(new Request(origin + '/dashboard'), {});
  const html = await response.text();
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/dashboard') return route.fulfill({ contentType: 'text/html', body: html });
    return route.fulfill({ json: {
      authenticated: true, user: { name: 'Test', email: 'test@example.com', emailVerified: true, plan: 'standard' },
      quota: { maxBatch: 15, dailyLimit: 60, remaining: 60 }, configured: true,
    } });
  });
  await page.goto(origin + '/dashboard');
  await expect(page.locator('#profileUrl')).toBeVisible();
});

test('keeps line breaks and blocks oversized batches without losing links', async ({ page }) => {
  const input = page.locator('#profileUrl');
  await input.fill(link);
  await input.press('Enter');
  await expect(input).toHaveValue(link + '\n');
  const links = Array.from({ length: 6 }, (_, i) => link + i).join('\n');
  await input.fill(links);
  let starts = 0;
  await page.route('**/api/batch/start', route => { starts++; return route.abort(); });
  await page.click('#btnSubmit');
  await expect(page.locator('#batchHint')).toContainText('Move 1 link');
  await expect(input).toHaveValue(links);
  await page.selectOption('#batchSize', '10');
  await expect(page.locator('#batchHint')).toBeHidden();
  await expect(page.locator('#linkCount')).toHaveText('6 / 10 links');
  expect(starts).toBe(0);
});

test('prevents duplicate starts, recovers from quota errors and handles empty results', async ({ page }) => {
  let starts = 0;
  await page.route('**/api/batch/start', route => ++starts === 1
    ? route.fulfill({ status: 429, json: { message: 'Daily limit reached' } })
    : route.fulfill({ json: { batchId: 'test', maxBatch: 5 } }));
  await page.route('**/api/download?*', route => route.fulfill({ json: { items: [] } }));
  await page.fill('#profileUrl', link);
  const submit = page.locator('#btnSubmit');
  await submit.evaluate(button => { button.click(); button.click(); });
  await expect(page.locator('#statusSub')).toHaveText('Daily limit reached');
  await expect(submit).toBeEnabled();
  expect(starts).toBe(1);
  await submit.click();
  await expect(page.locator('#batchResults')).toContainText('No supported video');
  await expect(submit).toBeEnabled();
  expect(starts).toBe(2);
});

test('deduplicates links and saves a video after a transient network failure', async ({ page }) => {
  let attempts = 0;
  await page.route('**/api/batch/start', route => ++attempts === 1
    ? route.abort()
    : route.fulfill({ json: { batchId: 'test', maxBatch: 5 } }));
  await page.route('**/api/download?*', route => route.fulfill({ json: {
    platform: 'YouTube', title: 'Example',
    items: [{ type: 'video', completionId: 'one', quality: '720p', ext: 'mp4', file: '/sample.mp4', name: 'example.mp4' }],
  } }));
  await page.route('**/sample.mp4', route => route.fulfill({ contentType: 'video/mp4', body: 'sample' }));
  await page.fill('#profileUrl', link + '\n' + link);
  await expect(page.locator('#linkCount')).toHaveText('1 / 5 links');
  await page.click('#btnSubmit');
  await expect(page.locator('#statusText')).toHaveText('Processing interrupted');
  await page.click('#btnSubmit');
  await expect(page.locator('#statusText')).toHaveText('Done: 1 of 1 processed');
  const saved = page.waitForEvent('download');
  await page.click('#batchResults .btn-download');
  const download = await saved;
  expect(download.suggestedFilename()).toBe('example.mp4');
  expect(await download.failure()).toBeNull();
});

test('honors a long HTTP-date Retry-After without submitting the remaining links', async ({ page }) => {
  let starts = 0;
  let lookups = 0;
  await page.route('**/api/batch/start', route => {
    starts++;
    return route.fulfill({ json: { batchId: 'fixture', maxBatch: 5 } });
  });
  await page.route('**/api/download?*', route => {
    lookups++;
    return route.fulfill({
      status: 429,
      headers: { 'Retry-After': new Date(Date.now() + 120000).toUTCString() },
      json: { error: 'rate_limited' },
    });
  });
  const links = link + '\n' + link.replace('abcdefghijk', 'zyxwvutsrqp');
  await page.locator('#profileUrl').fill(links);
  await page.locator('#btnSubmit').click();
  await expect(page.locator('#statusText')).toHaveText('Batch paused');
  await expect(page.locator('#statusSub')).toContainText(/ (?:11[0-9]|120) seconds/);
  await expect(page.locator('#profileUrl')).toHaveValue(links);
  await page.locator('#btnSubmit').click();
  await expect(page.locator('#statusText')).toHaveText('Video service is busy');
  expect(starts).toBe(1);
  expect(lookups).toBe(1);
});

test('ZIP can be retried if the library loads without initializing', async ({ page }) => {
  let libraryRequests = 0;
  let fileRequests = 0;
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', route => {
    libraryRequests++;
    return route.fulfill({
      contentType: 'application/javascript',
      body: libraryRequests === 1 ? '/* empty library response */' : `
        window.JSZip = class {
          file() {}
          generateAsync() { return Promise.resolve(new Blob(['mock zip'])); }
        };
      `,
    });
  });
  await page.route('**/api/batch/start', route => route.fulfill({ json: { batchId: 'fixture', maxBatch: 5 } }));
  await page.route('**/api/download?*', route => route.fulfill({ json: {
    platform: 'YouTube', title: 'Tutorial / Kopi: sore?',
    items: [{ type: 'video', completionId: 'zip-one', quality: '720p', ext: 'mp4', file: '/zip-sample.mp4', name: 'example.mp4' }],
  } }));
  await page.route('**/zip-sample.mp4', route => {
    fileRequests++;
    return route.fulfill({ contentType: 'video/mp4', body: 'sample' });
  });
  await page.locator('#profileUrl').fill(link);
  await page.locator('#btnSubmit').click();
  const zip = page.getByRole('button', { name: 'Download 720p ZIP 1' });
  await zip.click();
  await expect(page.getByText('The ZIP library could not be initialized. Try again.')).toBeVisible();
  expect(fileRequests).toBe(0);
  const saved = page.waitForEvent('download');
  await zip.click();
  const download = await saved;
  const firstName = download.suggestedFilename();
  expect(firstName).toMatch(/^Klypza-Tutorial-Kopi-sore-[0-9a-f-]{36}\.zip$/);
  expect(await download.failure()).toBeNull();
  expect(libraryRequests).toBe(2);
  expect(fileRequests).toBe(1);

  const savedAgain = page.waitForEvent('download');
  await zip.click();
  const secondDownload = await savedAgain;
  expect(await secondDownload.failure()).toBeNull();
  expect(secondDownload.suggestedFilename()).toMatch(/^Klypza-Tutorial-Kopi-sore-[0-9a-f-]{36}\.zip$/);
  expect(secondDownload.suggestedFilename()).not.toBe(firstName);
});

test('changing a filter does not allow an overlapping ZIP transfer', async ({ page }) => {
  let releaseFile;
  const pendingFile = new Promise(resolve => { releaseFile = resolve; });
  let fileRequests = 0;

  await page.route('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      window.JSZip = class {
        file() {}
        generateAsync() { return Promise.resolve(new Blob(['mock zip'])); }
      };
    `,
  }));
  await page.route('**/api/batch/start', route => route.fulfill({ json: { batchId: 'fixture', maxBatch: 5 } }));
  await page.route('**/api/download?*', route => route.fulfill({ json: {
    platform: 'YouTube', title: 'Example',
    items: [{ type: 'video', completionId: 'active-zip', quality: '720p', ext: 'mp4', file: '/held-zip.mp4', name: 'example.mp4' }],
  } }));
  await page.route('**/held-zip.mp4', async route => {
    fileRequests++;
    await pendingFile;
    await route.fulfill({ contentType: 'video/mp4', body: 'sample' });
  });

  await page.locator('#profileUrl').fill(link);
  await page.locator('#btnSubmit').click();
  const zip = page.getByRole('button', { name: 'Download 720p ZIP 1' });
  try {
    await zip.click();
    await expect.poll(() => fileRequests).toBe(1);
    await page.locator('#noWatermark').uncheck();
    await zip.click();
    await expect(page.getByText('A video in this ZIP is already being downloaded.')).toBeVisible();
    expect(fileRequests).toBe(1);

    const saved = page.waitForEvent('download');
    releaseFile();
    expect(await (await saved).failure()).toBeNull();
    const savedAgain = page.waitForEvent('download');
    await zip.click();
    expect(await (await savedAgain).failure()).toBeNull();
    expect(fileRequests).toBe(2);
  } finally {
    releaseFile();
  }
});
