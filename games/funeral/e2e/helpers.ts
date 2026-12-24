import { expect, type Page } from '@playwright/test';

export const SIZES = [
  { width: 360, height: 740 },
  { width: 320, height: 568 },
];

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  // the preview server has no API: the browser notes the failed request, and the page carries on
  page.on('console', (m) => m.type() === 'error' && !m.location().url.includes('/api/') && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** The page does not scroll, and nothing spills out of the silver rules. */
export async function expectNoOverflow(page: Page): Promise<void> {
  await expect(async () => {
    const spill = await page.evaluate(() => {
      const rules = document.querySelector('.card .rules')!.getBoundingClientRect();
      const out = [...document.querySelectorAll<HTMLElement>('.card .rules > *, .card dd, .card dt')]
        .filter((node) => node.offsetParent)
        .filter((node) => {
          const r = node.getBoundingClientRect();
          return r.width > 0 && (r.left < rules.left - 1 || r.right > rules.right + 1 || r.top < rules.top - 1 || r.bottom > rules.bottom + 1 || node.scrollWidth > node.clientWidth + 1);
        })
        .map((node) => node.className || node.tagName);
      return { out, x: document.documentElement.scrollWidth - innerWidth, y: document.documentElement.scrollHeight - innerHeight };
    });
    expect(spill).toEqual({ out: [], x: 0, y: 0 });
  }).toPass({ timeout: 2000 });
}

/** Every visible run of text is drawn with a webfont, never a system face. */
export async function expectOwnFonts(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: '.lang button, .opening, .name, .dates dt, .dates dd, .label, .cause-text, .epitaph, .survived-text, .note-text, .arrange, .link, .mute, .form-title, .blank-label, .proceed, .examples button, .quiet, .warn, .ask-text, .ask-note, .plain',
  });
  let drawn = 0;
  for (const nodeId of nodeIds) {
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    drawn += fonts.length;
    expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
  }
  expect(drawn).toBeGreaterThan(1);
}

export async function open(page: Page, lang: string, hash = ''): Promise<void> {
  await page.goto(`/funeral/?lang=${lang}${hash}`);
  await page.evaluate(() => document.fonts.ready);
}

/** From the front page to the form, the words written, the tap. */
export async function arrange(page: Page, text: string): Promise<void> {
  await page.locator('.arrange:visible, .again:visible, .rewrite:visible').first().click();
  await page.locator('#resolution').fill(text);
  await page.locator('.proceed').click();
}

export const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
