// Part 6 pictures: SHOTS=<dir> E2E_PORT=4332 npx playwright test -c scripts/firework-shots.config.ts shots6
import { writeFile } from 'node:fs/promises';
import { type Page, test } from '@playwright/test';
import { serve } from '../games/firework/e2e/server';

const out = process.env.SHOTS ?? 'shots';
test.use({ timezoneId: 'Asia/Dhaka', deviceScaleFactor: 2 });
test.describe.configure({ mode: 'parallel' });

const BEFORE = '2026-12-30T08:00:00Z';
const AFTER = '2026-12-31T18:30:00Z';
const OVER = '2027-01-02T08:00:00Z';
const SIZES = { tall: { width: 360, height: 740 }, small: { width: 320, height: 568 } };
const KEPT = { shell: 'willow', message: 'sleep', zone: 360, number: 2481 };

const shot = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}/${name}.png` });
};
const ordered = (page: Page) =>
  page.addInitScript((o) => localStorage.setItem('fun2026.firework.order', o), JSON.stringify(KEPT));

/** The share picture itself, at its full size. */
const card = async (page: Page, name: string) => {
  await page.locator('.sheet img').waitFor();
  const data = await page.locator('.sheet img').evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.92);
  });
  await writeFile(`${out}/${name}.jpg`, Buffer.from(data.split(',')[1]!, 'base64'));
};

for (const lang of ['en', 'bn'] as const) {
  for (const [size, viewport] of Object.entries(SIZES)) {
    test(`part 6 ${lang} ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const server = await serve(page, BEFORE);
      server.fill(40);
      await ordered(page);
      await page.goto(`/firework/?lang=${lang}&now=${BEFORE}`);
      await page.waitForTimeout(400);
      await shot(page, `${lang}-${size}-1-yours`);
      await page.locator('.share-card').click();
      await page.locator('.sheet img').waitFor();
      await shot(page, `${lang}-${size}-2-sheet`);
      if (size === 'tall') await card(page, `${lang}-card-plate`);
      server.setTime(AFTER);
      await page.goto(`/firework/?lang=${lang}&now=${AFTER}`);
      await page.locator('.share-card').click();
      if (size === 'tall') await card(page, `${lang}-card-sky`);
      await page.goto(`/firework/?lang=${lang}&now=${OVER}`);
      await page.waitForTimeout(400);
      await shot(page, `${lang}-${size}-3-after-ordered`);
      await page.goto(`/firework/?lang=${lang}&now=${OVER}&watch=360&skip=200`);
      await page.locator('.show-end').waitFor();
      await shot(page, `${lang}-${size}-4-show-end`);
    });

    test(`part 6 visitor ${lang} ${size}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/firework/?lang=${lang}&now=${OVER}`);
      await page.waitForTimeout(400);
      await shot(page, `${lang}-${size}-5-after-visitor`);
      await page.goto(`/firework/?lang=${lang}#rehearsal`);
      await page.reload();
      await page.locator('.order').click();
      await shot(page, `${lang}-${size}-6-rehearsal-slip`);
      await page.locator('.choices input').first().check();
      await page.locator('.slip-send').click();
      await page.waitForTimeout(600);
      await shot(page, `${lang}-${size}-7-rehearsal-yours`);
    });
  }

  test(`the object on the table ${lang}`, async ({ page }) => {
    // the home page with this game's object laid on it, as go-live will lay it
    await page.setViewportSize(SIZES.tall);
    await page.goto(`/?lang=${lang}`);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${out}/${lang}-home-table.png`, fullPage: true });
  });
}
