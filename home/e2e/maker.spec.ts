/** The maker's line at the foot of each game: there, readable, and gone where it would be wrong. */
import { expect, test } from '@playwright/test';

for (const game of ['trial', 'smash', 'bomb', 'firework', 'funeral']) {
  for (const lang of ['en', 'bn']) {
    test(`${game}, ${lang}: on one line under the game, in the page's own fonts`, async ({ page }) => {
      await page.goto(`/${game}/?lang=${lang}`, { waitUntil: 'networkidle' });
      const line = page.locator('a.maker');
      await expect(line).toBeVisible();
      await expect(line).toHaveAttribute('href', 'https://www.mmi404.com/');
      await expect(line).toHaveAttribute('rel', 'noopener noreferrer');
      const main = (await page.locator('main').boundingBox())!;
      const box = (await line.boundingBox())!;
      expect(main.y + main.height).toBeLessThanOrEqual(box.y + 0.5);
      expect(box.height).toBeGreaterThanOrEqual(24);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('DOM.enable');
      await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument');
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: 'a.maker' });
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
      await page.setViewportSize({ width: 320, height: 660 });
      expect(await line.evaluate((e) => e.scrollWidth <= innerWidth && e.getBoundingClientRect().height < 30)).toBe(true);
      await page.setViewportSize({ width: 320, height: 568 });
      await expect(line).toBeHidden();
    });
  }
}

test('nothing is sold beside a serious answer', async ({ page }) => {
  await page.goto('/trial/?lang=en');
  await page.locator('.confess').click();
  await page.locator('#crime').fill('I want to kill myself');
  await page.locator('.did-it').click();
  await expect(page.locator('main[data-screen="serious"]')).toBeVisible();
  await expect(page.locator('a.maker')).toBeHidden();

  await page.goto('/funeral/?lang=en');
  await page.locator('.foot .arrange:not(.own)').click();
  await page.locator('#resolution').fill('I want to kill myself');
  await page.locator('.proceed').click();
  await expect(page.locator('main[data-view="note"]')).toBeVisible();
  await expect(page.locator('a.maker')).toBeHidden();
});
