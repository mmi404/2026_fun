import { expect, type Page } from '@playwright/test';

export const LANGS = ['en', 'bn'] as const;
export const SIZES = [{ width: 360, height: 740 }, { width: 320, height: 568 }] as const;

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** Waits until the lettering has been measured in the right face. */
export async function open(page: Page, query: string): Promise<void> {
  await page.goto(`/smash/?${query}`);
  await expect(page.locator('html[data-ready]')).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
}

export async function expectNoOverflow(page: Page): Promise<void> {
  const spill = await page.evaluate(() => {
    const out = [...document.querySelectorAll<Element>('.title text, .slogan-art text, .lang, .mute, .again, .hint')]
      .filter((node) => node.getClientRects().length)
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
