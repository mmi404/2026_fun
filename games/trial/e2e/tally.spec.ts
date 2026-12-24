/** The four numbers: sent once, numbers only, not at all when asked not to, and never in the way. */
import { expect, test, type Page } from '@playwright/test';
import { button, collectErrors, toVerdict, words } from './helpers';

interface Sent { method: string; path: string; body: string }

async function listen(page: Page, answer: 'ok' | 'error' | 'dead' = 'ok'): Promise<Sent[]> {
  const sent: Sent[] = [];
  await page.context().route('**/api/**', (route) => {
    const request = route.request();
    sent.push({ method: request.method(), path: new URL(request.url()).pathname, body: request.postData() ?? '' });
    return answer === 'dead' ? route.abort() : route.fulfill({ status: answer === 'ok' ? 200 : 500, body: '{}' });
  });
  // headless browsers have no share sheet
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: async () => {} });
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => true });
  });
  return sent;
}

/** What a phone does when the player switches to another app, and back. */
const hide = (page: Page) =>
  page.evaluate(() => {
    for (const state of ['hidden', 'visible']) {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
      document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
    }
  });

/** Confess, share the card, send a suit, open it as a summons. */
async function visit(page: Page): Promise<void> {
  await toVerdict(page, 'en', 'I wrote a secret nobody else may read');
  await expect(page.locator('.sheet')).toHaveClass(/pictured/);
  await button(page, 'Share the verdict').click();
  await button(page, 'Sue a friend').click();
  await page.locator('#friend').fill('Zubeida');
  await page.locator('#deed').fill('Kept my umbrella since July');
  await button(page, 'File the case').click();
  await button(page, 'Send the summons').click();
}

test('one request a visit, holding numbers and nothing else', async ({ page }) => {
  const sent = await listen(page);
  await page.goto('/trial/?lang=en');
  await hide(page);
  expect(sent).toEqual([]); // nothing to report
  await visit(page);
  expect(sent).toEqual([]); // nothing until the page is put away
  await hide(page);
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({ method: 'POST', path: '/api/trial/tally' });
  expect(JSON.parse(sent[0]!.body)).toEqual({ confessions: 1, cards: 1, suits: 1 });
  await hide(page);
  await page.goto('/');
  await page.waitForTimeout(300);
  expect(sent).toHaveLength(1);
});

test('an opened summons is counted, its pleaded verdict is not a confession', async ({ page }) => {
  const sent = await listen(page);
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: async (d: { url: string }) => void Object.assign(window, { url: d.url }) }));
  await page.goto('/trial/?lang=en');
  await button(page, 'or sue a friend').click();
  await page.locator('#friend').fill('Zubeida');
  await page.locator('#deed').fill('Kept my umbrella since July');
  await button(page, 'File the case').click();
  await button(page, 'Send the summons').click();
  const url = await page.evaluate(() => (window as unknown as { url: string }).url);
  const friend = await page.context().newPage();
  await friend.goto(url);
  await button(friend, 'Plead guilty').click();
  await button(friend, words.en.skip).click();
  await hide(friend);
  await expect.poll(() => sent.length).toBe(1);
  expect(JSON.parse(sent[0]!.body)).toEqual({ summons: 1 });
});

for (const signal of ['doNotTrack', 'globalPrivacyControl'] as const) {
  test(`${signal}: nothing is ever sent`, async ({ page }) => {
    const sent = await listen(page);
    await page.addInitScript((signal) => Object.defineProperty(Navigator.prototype, signal, { configurable: true, get: () => (signal === 'doNotTrack' ? '1' : true) }), signal);
    await visit(page);
    await hide(page);
    await page.goto('/');
    await page.waitForTimeout(300);
    expect(sent).toEqual([]);
  });
}

for (const answer of ['error', 'dead'] as const) {
  test(`the server ${answer === 'error' ? 'failing' : 'unreachable'}: the game is the same`, async ({ page }) => {
    const errors = collectErrors(page);
    const sent = await listen(page, answer);
    await visit(page);
    await hide(page);
    await expect.poll(() => sent.length).toBe(1);
    await page.goto('/trial/?lang=en');
    await toVerdict(page, 'en');
    // the browser may note the failed request itself; the game raises nothing
    expect(errors.filter((e) => !e.startsWith('Failed to load resource'))).toEqual([]);
  });
}
