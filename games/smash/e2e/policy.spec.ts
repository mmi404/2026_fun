/** Under the real headers (public/_headers), served by the real Worker on this computer. */
import { expect, test } from '@playwright/test';
import { hide, smashAndSettle, write } from './helpers';

const worker = `http://localhost:${Number(process.env.E2E_PORT ?? 4173) + 1000}`;

test('a whole visit breaks no rule of the content policy', async ({ page }) => {
  await page.addInitScript(() => {
    const broken: string[] = [];
    document.addEventListener('securitypolicyviolation', (e) => broken.push(`${e.violatedDirective} ${e.blockedURI}`));
    Object.assign(window, { broken });
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => false });
  });
  const response = await page.goto(`${worker}/smash/?lang=bn&manual`);
  expect(response!.headers()['content-security-policy']).toContain("script-src 'self'");
  await expect(page.locator('html[data-ready]')).toBeAttached();
  await write(page, 'বাসে চার ঘণ্টা', 'traffic');
  await page.locator('[data-kind="tv"]').click();
  await smashAndSettle(page);
  await expect(page.locator('.share')).toBeEnabled();
  await Promise.all([page.waitForEvent('download'), page.locator('.share').click()]);
  await hide(page);
  expect(await page.evaluate(() => (window as unknown as { broken: string[] }).broken)).toEqual([]);
});
