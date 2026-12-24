/** The player's own words: painted on the thing, refused when they should be, and never sent. */
import { expect, test } from '@playwright/test';
import { collectErrors, hide, open, panel, run, smashAndSettle, write } from './helpers';

const secret = 'ট্রাফিক জ্যাম 😡 xylophone';

test('words are painted, break with the thing, and never leave the phone', async ({ page }) => {
  const errors = collectErrors(page);
  const out: string[] = [];
  page.on('request', (r) => out.push(`${r.url()} ${r.postData() ?? ''} ${JSON.stringify(r.headers())}`));
  await open(page, 'lang=en&manual', 4);
  await write(page, secret, 'traffic');
  await expect(page.locator('.board-text')).toHaveText(secret);
  await expect(page.locator('.hit')).toHaveAccessibleName(/xylo/);
  await run(page, 600);
  await smashAndSettle(page);
  await expect(page.locator('.share')).toBeEnabled();
  await hide(page);
  await expect.poll(() => out.some((r) => r.includes('/api/smash/tally'))).toBe(true);
  for (const request of out) expect(decodeURIComponent(request)).not.toMatch(/xylo|ট্রাফিক/);
  const kept = await page.evaluate(() => `${location.href} ${JSON.stringify(localStorage)} ${JSON.stringify(sessionStorage)} ${document.cookie}`);
  expect(decodeURIComponent(kept)).not.toMatch(/xylo|ট্রাফিক/);
  expect(errors).toEqual([]);
});

test('harm is answered kindly, abuse is turned down, a name is nudged to the thing', async ({ page }) => {
  await open(page, 'lang=en&manual');
  await page.locator('.board').click();
  const tryOut = async (text: string) => {
    await page.locator('#words').fill(text);
    await page.locator('.paint').click();
  };
  await tryOut('kill myself');
  await expect(page.locator('.note')).toContainText('You matter');
  await expect(page.locator('#words')).toHaveValue('');
  await tryOut('beat my boss');
  await expect(page.locator('.note')).toContainText('something else');
  await tryOut('Rafi');
  await expect(page.locator('.instead')).toHaveText('Rafi’s excuses');
  await expect(page.locator('.sheet')).toBeVisible();
  await expect(page.locator('.board-text')).toHaveText('Paint your words on it');
  await page.locator('.instead').click();
  await expect(page.locator('.sheet')).toBeHidden();
  await expect(page.locator('.board-text')).toHaveText('Rafi’s excuses');
});

for (const lang of ['en', 'bn'] as const) {
  test(`${lang}: five kinds, four ready lines each, fitting a small phone in its own fonts`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page, `lang=${lang}&manual`);
    await page.locator('.board').click();
    await expect(page.locator('.cat')).toHaveCount(5);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    for (const category of ['work', 'exams', 'traffic', 'ex', 'other']) {
      await page.locator(`[data-cat="${category}"]`).click();
      await expect(page.locator('.idea')).toHaveCount(4);
      await page.evaluate(() => document.fonts.ready);
      const spill = await page.evaluate(() => {
        const sheet = document.querySelector('.sheet')!;
        return { x: sheet.scrollWidth - sheet.clientWidth, y: sheet.scrollHeight - sheet.clientHeight };
      });
      expect(spill).toEqual({ x: 0, y: 0 });
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '.sheet h2, .cat, .idea, .tip, .clear, .paint' });
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
      }
    }
    await page.locator('.idea').first().click();
    await expect(page.locator('.sheet')).toBeHidden();
    await smashAndSettle(page);
    await expect(panel(page)).toHaveAttribute('data-state', 'settled');
  });
}

test('very long words and a family of emoji are kept whole', async ({ page }) => {
  await open(page, 'lang=bn&manual');
  await write(page, 'antidisestablishmentarianism');
  await expect(page.locator('.board-text')).toHaveText('antidisestablishmentaria');
  await write(page, `${'ক'.repeat(23)}👨‍👩‍👧 আরো`);
  await expect(page.locator('.board-text')).toHaveText(`${'ক'.repeat(23)}👨‍👩‍👧`);
});

for (const [lang, words, joke] of [
  ['en', 'everything ends', 'Just a joke, paint it'],
  ['bn', 'জীবনটাই', 'মজা করেই লিখেছি'],
] as const)
  test(`${lang}: an unclear line is asked about, and painted only on a yes`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page, `lang=${lang}&manual`);
    await page.locator('.board').click();
    await page.locator('#words').fill(words);
    await page.locator('.paint').click();
    const yes = page.getByRole('button', { name: joke });
    await expect(yes).toBeInViewport({ ratio: 1 });
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}/ask-${lang}.png` });
    expect(await page.locator('.sheet').evaluate((s) => s.scrollWidth - s.clientWidth)).toBeLessThanOrEqual(0);
    await yes.click();
    await expect(page.locator('.sheet')).toBeHidden();
    await expect(page.locator('.board')).toContainText(words);
  });
