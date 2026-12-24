import { expect, type Page } from '@playwright/test';

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

export const SIZES = [
  { width: 360, height: 740 },
  { width: 320, height: 568 },
] as const;

/** Nothing may spill off the label or out of its own box, and the page never scrolls. */
export async function expectNoOverflow(page: Page): Promise<void> {
  // measured at rest: a stamp being slapped on starts bigger than the label
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity),
  );
  const spill = await page.evaluate(() => {
    const inner = document.querySelector('.print')!.getBoundingClientRect();
    const out = [...document.querySelectorAll<HTMLElement>('.print p, .print button')]
      .filter((node) => node.offsetParent)
      .filter((node) => {
        const r = node.getBoundingClientRect();
        return r.left < inner.left + 20 || r.right > inner.right - 20 || r.bottom > inner.bottom - 20 || node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 4;
      })
      .map((node) => node.className || node.tagName);
    return {
      out,
      x: document.documentElement.scrollWidth - innerWidth,
      y: document.documentElement.scrollHeight - innerHeight,
    };
  });
  expect(spill).toEqual({ out: [], x: 0, y: 0 });
}
