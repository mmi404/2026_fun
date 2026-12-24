import { expect, type Page } from '@playwright/test';

export const LANGS = ['en', 'bn'] as const;
export const SIZES = [{ width: 360, height: 740 }, { width: 320, height: 568 }] as const;
export const KINDS = ['bottle', 'tv', 'clock'] as const;

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

export interface Sent {
  method: string;
  path: string;
  body: string;
}

/** Stands in for the Worker, and keeps what the page sent it. `total` is every category's count. */
export async function serve(page: Page, total: number | 'off' = 0): Promise<Sent[]> {
  const sent: Sent[] = [];
  await page.route('**/api/**', (route) => {
    const request = route.request();
    sent.push({ method: request.method(), path: new URL(request.url()).pathname, body: request.postData() ?? '' });
    if (total === 'off') return route.abort();
    const counts = Object.fromEntries(['work', 'exams', 'traffic', 'ex', 'other'].map((c) => [c, total]));
    return route.fulfill({ json: { counts } });
  });
  return sent;
}

/** Waits until the lettering has been measured in the right face. */
export async function open(page: Page, query: string, total: number | 'off' = 0): Promise<Sent[]> {
  const sent = await serve(page, total);
  await page.goto(`/smash/?${query}`);
  await expect(page.locator('html[data-ready]')).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
  return sent;
}

export const panel = (page: Page) => page.locator('.panel');

export type Staged = { smashStage: { tick(ms: number): void; press(): void; release(): void; pieces: number; shards: number; where: { x: number; y: number }[] } };

/** Steps the stage's own clock (?manual): the same frames as the screen would see, without waiting. */
export const run = (page: Page, ms: number) =>
  page.evaluate((ms) => {
    const { smashStage } = window as unknown as Staged;
    for (let left = ms; left > 0.01; left -= 1000 / 60) smashStage.tick(Math.min(left, 1000 / 60));
  }, ms);

export async function smash(page: Page, hold = 900): Promise<void> {
  await run(page, 500);
  await page.evaluate(() => (window as unknown as Staged).smashStage.press());
  await run(page, hold);
  await page.evaluate(() => (window as unknown as Staged).smashStage.release());
}

export async function smashAndSettle(page: Page, hold = 900): Promise<void> {
  await smash(page, hold);
  await run(page, 3600);
  await expect(panel(page)).toHaveAttribute('data-state', 'settled');
}

export async function goAgain(page: Page): Promise<void> {
  await page.locator('.again').click();
  await run(page, 700);
  await expect(panel(page)).toHaveAttribute('data-state', 'ready');
}

/** Puts words on the object through the sign painter's board. */
export async function write(page: Page, text: string, category = 'other'): Promise<void> {
  await page.locator('.board').click();
  await page.locator(`[data-cat="${category}"]`).click();
  await page.locator('#words').fill(text);
  await page.locator('.paint').click();
}

/** What a phone does when the player switches to another app, and back. */
export const hide = (page: Page) =>
  page.evaluate(() => {
    for (const state of ['hidden', 'visible']) {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
      document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
    }
  });

export async function expectNoOverflow(page: Page): Promise<void> {
  const spill = await page.evaluate(() => {
    const selectors = '.title text, .slogan-art text, .lang, .mute, .hint, .board, .pick, .w-top, .w-line > *, .after button';
    const out = [...document.querySelectorAll<Element>(selectors)]
      .filter((node) => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden')
      .filter((node) => {
        const r = node.getBoundingClientRect();
        // the text's box is its em box, which may be taller than its ink
        const tall = node.tagName === 'text' ? 24 : 0;
        return r.left < -2 || r.right > innerWidth + 2 || r.top < -tall || r.bottom > innerHeight + tall;
      })
      .map((node) => node.textContent);
    return { out, x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight };
  });
  expect(spill).toEqual({ out: [], x: 0, y: 0 });
}
