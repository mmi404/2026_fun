/** The new things on the real Worker, under public/_headers: nothing may break the policy. */
import { expect, type Page, test } from '@playwright/test';

test.use({ baseURL: `http://localhost:${Number(process.env.E2E_PORT ?? 4173) + 1000}` });

async function watch(page: Page): Promise<string[]> {
  const faults: string[] = [];
  await page.exposeFunction('fault', (text: string) => faults.push(text));
  await page.addInitScript(() => {
    addEventListener('securitypolicyviolation', (e) =>
      (window as unknown as { fault(t: string): void }).fault(`${e.violatedDirective} ${e.blockedURI}`),
    );
  });
  page.on('pageerror', (e) => faults.push(e.message));
  page.on('console', (m) => m.type() === 'error' && faults.push(m.text()));
  return faults;
}

test('order, calendar, picture and rehearsal under the site’s policy', async ({ page }) => {
  const faults = await watch(page);
  await page.goto('/firework/?lang=bn');
  await page.getByRole('button', { name: 'এই বাজি অর্ডার করুন' }).click();
  await page.locator('.choices input').first().check();
  await page.locator('.slip-send').click();
  await Promise.all([page.waitForEvent('download'), page.locator('.calendar').click()]);
  await page.locator('.share-card').click();
  await expect(page.locator('.sheet img')).toBeVisible();
  await Promise.all([page.waitForEvent('download'), page.locator('.sheet-save').click()]);
  await page.goto('/firework/?lang=en#rehearsal');
  await page.reload();
  await expect(page.locator('.mark')).toBeVisible();
  expect(faults).toEqual([]);
});
