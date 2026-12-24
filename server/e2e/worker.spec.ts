/** The built site behind the real Worker, run locally by wrangler: headers, policy and the API. */
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { button, collectErrors, words } from '../../games/trial/e2e/helpers';

const base = `http://localhost:${Number(process.env.E2E_PORT ?? 4173) + 1000}`;
test.use({ baseURL: base });
// one after another: they share the counters
test.describe.configure({ mode: 'serial' });

const counts = async (request: APIRequestContext) =>
  ((await (await request.get('/api/trial/counts')).json()) as { counts: Record<string, number> }).counts;

/** Every breach of the content policy and every error, across all pages of the context. */
async function watch(page: Page): Promise<string[]> {
  const faults: string[] = [];
  await page.context().exposeFunction('fault', (text: string) => faults.push(text));
  await page.context().addInitScript(() => {
    addEventListener('securitypolicyviolation', (e) => (window as unknown as { fault(t: string): void }).fault(`${e.violatedDirective} ${e.blockedURI}`));
  });
  page.context().on('page', (p) => p.on('pageerror', (e) => faults.push(e.message)));
  page.context().on('console', (m) => m.type() === 'error' && faults.push(m.text()));
  page.on('pageerror', (e) => faults.push(e.message));
  return faults;
}

test('headers on pages, hashed files and the API', async ({ request }) => {
  for (const path of ['/', '/trial/']) {
    const headers = (await request.get(path)).headers();
    const policy = headers['content-security-policy']!;
    expect(policy).toContain("default-src 'none'");
    expect(policy).toContain("script-src 'self';");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toMatch(/https?:|\*/);
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('no-referrer');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['cache-control']).toContain('max-age=0');
    expect(headers['set-cookie']).toBeUndefined();
  }
  const asset = (await (await request.get('/trial/')).text()).match(/\/assets\/[^"]+\.js/)![0];
  expect((await request.get(asset)).headers()['cache-control']).toBe('public, max-age=31536000, immutable');
  const api = await request.get('/api/trial/counts');
  expect(api.headers()['cache-control']).toBe('no-store');
  expect((await api.json()).now).toBeGreaterThan(0);
});

test('not found, trailing slash, and writes from elsewhere', async ({ request }) => {
  expect((await request.get('/no-such-page')).status()).toBe(404);
  expect((await request.get('/_headers')).status()).toBe(404);
  expect((await request.get('/trial', { maxRedirects: 0 })).headers()['location']).toBe('/trial/');
  expect((await request.get('/api/none')).status()).toBe(404);
  const foreign = await request.post('/api/trial/tally', { data: '{"cards":1}', headers: { Origin: 'https://other.example' } });
  expect(foreign.status()).toBe(403);
});

test('a whole play-through under the policy, and its one beacon arrives', async ({ page, request }) => {
  const faults = await watch(page);
  const before = await counts(request);
  await page.context().addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: async (d: { url?: string }) => void (d.url && Object.assign(window, { url: d.url })) });
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => true });
  });
  await page.goto('/?lang=en');
  await page.getByRole('link', { name: /2026 on Trial/ }).click();
  await button(page, words.en.confess).click();
  await page.locator('#crime').fill(words.en.crime);
  await button(page, words.en.submit).click();
  // the hearing plays out in full, drawing, sound and dust
  await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'verdict', { timeout: 15_000 });
  await expect(page.locator('.sheet')).toHaveClass(/pictured/);
  await button(page, 'Share the verdict').click();
  const [download] = await Promise.all([page.waitForEvent('download'), button(page, 'Save the picture').click()]);
  expect(download.suggestedFilename()).toBe('2026-on-trial.jpg');
  await button(page, 'Sue a friend').click();
  await page.locator('#friend').fill('Rafi');
  await page.locator('#deed').fill('Borrowed my charger in March and kept it');
  await button(page, 'File the case').click();
  await button(page, 'Send the summons').click();
  const url = await page.evaluate(() => (window as unknown as { url: string }).url);
  // leaving the page sends the beacon
  await page.goto('/?lang=bn');
  await expect
    .poll(async () => (await counts(request)).suits)
    .toBe(before.suits! + 1);

  await page.goto(url);
  await button(page, 'Plead guilty').click();
  await button(page, words.en.skip).click();
  await page.goto('/');
  await expect.poll(async () => (await counts(request)).summons).toBe(before.summons! + 1);
  const after = await counts(request);
  expect([after.confessions! - before.confessions!, after.cards! - before.cards!]).toEqual([1, 2]);
  expect(faults).toEqual([]);
});

test('the policy does stop what it should', async ({ page }) => {
  await page.goto('/trial/');
  const ran = await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.body.append(script);
    return 'injected' in window;
  });
  expect(ran).toBe(false);
});
