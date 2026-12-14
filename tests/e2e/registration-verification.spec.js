import {test,expect} from '@playwright/test';
import worker from '../../cloudflare/worker.mjs';
const origin='https://qa.klypza.test';
for (const scenario of [
  { name: 'registration recovers when the verification email is not sent', sent: false },
  { name: 'registration opens the dashboard after sending the email', sent: true },
  { name: 'registration explains a rejected request and preserves input', blocked: true },
]) {
  test(scenario.name, async ({page}) => {
    let authenticated = false;
    await page.route('**/*', async route => {
      const url=new URL(route.request().url());
      if(url.origin!==origin) return route.abort();
      if(url.pathname==='/register'||url.pathname==='/dashboard') {
        const res=await worker.fetch(new Request(url.href),{});
        return route.fulfill({contentType:'text/html',body:await res.text()});
      }
      if (url.pathname === '/api/auth/register') {
        if (scenario.blocked) {
          return route.fulfill({ status: 403, contentType: 'text/html', body: '<h1>Access denied</h1>' });
        }
        authenticated = true;
        return route.fulfill({
          status: 201,
          json: { ok: true, pendingVerification: true, verificationEmailSent: scenario.sent },
        });
      }
      return route.fulfill({json:{authenticated,user:{name:'Fixture',email:'qa@example.invalid'},configured:true}});
    });
    await page.goto(origin+'/register');
    for (const [id,value] of Object.entries({authName:'QA Fixture',authEmail:'qa@example.invalid',authPassword:'fixture-password',authConfirmPassword:'fixture-password'})) {
      await page.locator('#'+id).fill(value);
    }
    await page.locator('#authSubmit').click();
    if (scenario.blocked) {
      await expect(page.locator('#authMessage')).toContainText('The site could not accept this request.');
      await expect(page.locator('#authSubmit')).toBeEnabled();
      await expect(page.locator('#authEmail')).toHaveValue('qa@example.invalid');
      await expect(page).toHaveURL(origin + '/register');
    } else if (scenario.sent) {
      await expect(page).toHaveURL(origin+'/dashboard');
    } else {
      await expect(page.locator('#authMessage')).toContainText('verification email could not be sent');
      await expect(page.locator('#authSubmit')).toBeDisabled();
      const link=page.getByRole('link',{name:'Open dashboard'});
      await expect(link).toBeFocused();
      await link.click();
      await expect(page).toHaveURL(origin+'/dashboard');
    }
  });
}
