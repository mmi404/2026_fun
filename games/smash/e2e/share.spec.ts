/** The share picture: ready before the tap, shared inside it, saved when a phone cannot share. */
import { expect, test } from '@playwright/test';
import { collectErrors, open, smashAndSettle, write } from './helpers';

for (const lang of ['en', 'bn'] as const) {
  test(`${lang}: the picture is 1080x1920 and the share sheet opens inside the tap`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => true });
      Object.defineProperty(Navigator.prototype, 'share', {
        configurable: true,
        value: async (data: { files: File[] }) => {
          // the browser only shares while the tap is still warm
          const warm = navigator.userActivation.isActive;
          const picture = await createImageBitmap(data.files[0]!);
          Object.assign(window, { sent: { warm, w: picture.width, h: picture.height, size: data.files[0]!.size } });
        },
      });
    });
    await open(page, `lang=${lang}&manual`, 41);
    await write(page, lang === 'en' ? 'Monday meetings' : 'সোমবারের মিটিং', 'work');
    await smashAndSettle(page);
    await expect(page.locator('.share')).toBeEnabled();
    await page.locator('.share').click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { sent?: object }).sent)).toBeTruthy();
    const got = await page.evaluate(() => (window as unknown as { sent: { size: number } }).sent);
    expect(got).toMatchObject({ w: 1080, h: 1920, warm: true });
    expect(got.size).toBeLessThan(1_000_000);
    expect(errors).toEqual([]);
  });
}

test('a phone that cannot share files saves the picture', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => false }));
  await open(page, 'lang=en&manual');
  await smashAndSettle(page);
  await expect(page.locator('.share')).toHaveText('Save picture');
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.share').click()]);
  expect(download.suggestedFilename()).toBe('smash-2026.jpg');
});
