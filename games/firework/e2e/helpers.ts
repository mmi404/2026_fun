import { expect, type Page } from '@playwright/test';

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

export async function ready(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
}

export const overflow = (page: Page) =>
  page.evaluate(() => ({
    x: document.documentElement.scrollWidth - innerWidth,
    y: document.documentElement.scrollHeight - innerHeight,
  }));

export async function noOverflow(page: Page): Promise<void> {
  expect(await overflow(page)).toEqual({ x: 0, y: 0 });
}

/** An afternoon and a night well away from midnight, both before the event (tests run in UTC). */
export const DAY = '2026-12-30T14:00:00Z';
export const NIGHT = '2026-12-30T22:00:00Z';
