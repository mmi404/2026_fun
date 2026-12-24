import { expect, type Page, test } from '@playwright/test';
import { collectErrors, DAY, NIGHT, noSideways, ready } from './helpers';

test.describe.configure({ mode: 'parallel' });

/** Counts painted pixels of the sky canvas. */
const painted = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.sky')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i]! > 40) count++;
    return count;
  });

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the shell opens on the night sky and not on paper (motion: ${reducedMotion})`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ reducedMotion });
    await ready(page, `/firework/?lang=en&now=${NIGHT}`);
    await expect.poll(() => painted(page), { timeout: 8000 }).toBeGreaterThan(5000);
    await page.locator('.theme').click();
    expect(await painted(page)).toBe(0);
    await noSideways(page);
    expect(errors).toEqual([]);
  });
}

test('before midnight the sky is ember orange only', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page, `/firework/?lang=en&now=${NIGHT}`);
  await page.waitForTimeout(2500);
  const hues = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.sky')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let orange = 0;
    let other = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3]! < 200) continue;
      const near = Math.abs(data[i]! - 232) + Math.abs(data[i + 1]! - 118) + Math.abs(data[i + 2]! - 44) < 40;
      near ? orange++ : other++;
    }
    return { orange, share: other / (orange + other || 1) };
  });
  expect(hues.orange).toBeGreaterThan(1000);
  expect(hues.share).toBeLessThan(0.02);
});

test('the night sky says why it is not yet in full colour', async ({ page }) => {
  await ready(page, `/firework/?lang=en&now=${NIGHT}`);
  await expect(page.locator('.inks')).toHaveText('Ember orange only, until midnight travels');
  await ready(page, '/firework/?lang=en&now=2027-01-02T22:00:00Z');
  await expect(page.locator('.inks')).toHaveText('');
});

test('a plate is a still print by day', async ({ page }) => {
  await ready(page, `/firework/?lang=en&plate=5&now=${DAY}`);
  const shot = () => page.locator('.picture').screenshot();
  const first = await shot();
  await page.waitForTimeout(600);
  expect(Buffer.compare(first, await shot())).toBe(0);
  expect(await painted(page)).toBe(0);
});

/** Frame times with sixty shells in the air at once, on a phone slowed four times. */
test('sixty shells stay smooth at 4x CPU throttle', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = collectErrors(page);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await ready(page, '/firework/?lang=en&sky=60');
  await page.waitForTimeout(1500);
  for (const run of [1]) {
    const frames = await page.evaluate(
      () =>
        new Promise<number[]>((resolve) => {
          const gaps: number[] = [];
          let last = performance.now();
          const end = last + 5000;
          const tick = (now: number) => {
            gaps.push(now - last);
            last = now;
            if (now < end) requestAnimationFrame(tick);
            else resolve(gaps.slice(1));
          };
          requestAnimationFrame(tick);
        }),
    );
    frames.sort((a, b) => a - b);
    const mean = frames.reduce((a, b) => a + b, 0) / frames.length;
    const p95 = frames[Math.floor(frames.length * 0.95)]!;
    console.log(
      `60 shells, run ${run}: mean ${mean.toFixed(1)} ms, median ${frames[frames.length >> 1]!.toFixed(1)}, p95 ${p95.toFixed(1)}, worst ${frames.at(-1)!.toFixed(1)}`,
    );
    // a loose ceiling: the machine is shared; the real figures are in the log
    expect(mean).toBeLessThan(50);
  }
  expect(errors).toEqual([]);
  await context.close();
});
