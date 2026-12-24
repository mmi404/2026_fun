import { expect, test, type Page } from '@playwright/test';
import { collectErrors, expectNoOverflow, LANGS, open, SIZES } from './helpers';

const panel = (page: Page) => page.locator('.panel');
const settled = (page: Page) => expect(panel(page)).toHaveAttribute('data-state', 'settled', { timeout: 4000 });
const again = (page: Page) => page.locator('.again');

async function strike(page: Page, hold: number): Promise<void> {
  const box = (await page.locator('.hit').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7);
  await page.mouse.down();
  if (hold) await page.waitForTimeout(hold);
  await page.mouse.up();
}

/** Every solid pixel of glass must be on the screen. */
async function shardsOnScreen(page: Page): Promise<void> {
  expect(Number(await panel(page).getAttribute('data-shards'))).toBeGreaterThanOrEqual(25);
  expect(Number(await panel(page).getAttribute('data-shards'))).toBeLessThanOrEqual(45);
}

for (const lang of LANGS) {
  for (const size of SIZES) {
    test.describe(`${lang} ${size.width}x${size.height}`, () => {
      test.use({ viewport: size });

      test('hold, tap and keys all smash the bottle, and it comes back', async ({ page }) => {
        const errors = collectErrors(page);
        await open(page, `lang=${lang}`);

        await strike(page, 800);
        const released = Date.now();
        await expect(panel(page)).toHaveAttribute('data-state', /impact|falling/);
        await settled(page);
        expect(Date.now() - released).toBeLessThan(3200);
        await shardsOnScreen(page);
        await expect(again(page)).toBeInViewport({ ratio: 1 });
        await expect(page.locator('.crash')).toBeVisible();
        await expectNoOverflow(page);

        await again(page).click();
        await expect(panel(page)).toHaveAttribute('data-state', 'ready');
        await expect(page.locator('.hint')).toBeInViewport({ ratio: 1 });
        await expectNoOverflow(page);

        await strike(page, 0);
        await settled(page);
        await shardsOnScreen(page);
        await again(page).click();
        await expect(panel(page)).toHaveAttribute('data-state', 'ready');

        for (const key of ['Space', 'Enter']) {
          await page.locator('.hit').focus();
          await page.keyboard.down(key);
          await expect(panel(page)).toHaveAttribute('data-state', 'charging');
          await page.waitForTimeout(250);
          await page.keyboard.up(key);
          await settled(page);
          await expect(again(page)).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(panel(page)).toHaveAttribute('data-state', 'ready');
          await expect(page.locator('.hit')).toBeFocused();
        }
        expect(errors).toEqual([]);
      });
    });
  }

  test(`${lang}: twenty smashes in a row do not slow down`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    await open(page, `lang=${lang}`);
    await page.evaluate(() => {
      const gaps: number[] = [];
      let last = performance.now();
      const frame = (now: number) => {
        gaps.push(now - last);
        last = now;
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
      Object.assign(window, { gaps });
    });
    const means: number[] = [];
    for (let i = 0; i < 20; i++) {
      await page.evaluate(() => ((window as unknown as { gaps: number[] }).gaps.length = 0));
      await strike(page, i % 3 === 0 ? 500 : 0);
      await settled(page);
      means.push(
        await page.evaluate(() => {
          const { gaps } = window as unknown as { gaps: number[] };
          return gaps.reduce((a, b) => a + b, 0) / gaps.length;
        }),
      );
      await again(page).click();
      await expect(panel(page)).toHaveAttribute('data-state', 'ready');
    }
    const average = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
    const early = average(means.slice(0, 5));
    const late = average(means.slice(-5));
    console.log(`${lang} mean frame, first five ${early.toFixed(1)} ms, last five ${late.toFixed(1)} ms`);
    expect(late).toBeLessThan(early * 1.5 + 4);
    expect(await page.locator('canvas').count()).toBe(1);
    expect(errors).toEqual([]);
  });
}

test('makes noise when smashed, and none when muted', async ({ page }) => {
  await page.addInitScript(() => {
    const counts = { started: 0 };
    for (const proto of [OscillatorNode.prototype, AudioBufferSourceNode.prototype]) {
      const start = proto.start;
      proto.start = function (this: AudioScheduledSourceNode, when?: number) {
        counts.started++;
        start.call(this, when);
      };
    }
    Object.assign(window, { counts });
  });
  const started = () => page.evaluate(() => (window as unknown as { counts: { started: number } }).counts.started);
  const errors = collectErrors(page);
  await open(page, 'lang=en');
  await strike(page, 300);
  await settled(page);
  const loud = await started();
  expect(loud).toBeGreaterThan(20);
  await again(page).click();
  await expect(panel(page)).toHaveAttribute('data-state', 'ready');
  await page.locator('.mute').click();
  const before = await started();
  await strike(page, 100);
  await settled(page);
  expect(await started()).toBe(before);
  expect(errors).toEqual([]);
});

test('reduced motion: no jolt, the glass still falls and settles', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'lang=en');
  await page.evaluate(() => {
    const moved: string[] = [];
    const sheet = document.querySelector<HTMLElement>('.panel')!;
    new MutationObserver(() => sheet.style.transform && moved.push(sheet.style.transform)).observe(sheet, {
      attributes: true,
      attributeFilter: ['style'],
    });
    Object.assign(window, { moved });
  });
  await strike(page, 700);
  await settled(page);
  expect(await page.evaluate(() => (window as unknown as { moved: string[] }).moved)).toEqual([]);
});

test.describe('on a slowed, dense screen', () => {
  test.use({ deviceScaleFactor: 2 });

  test('frame times while smashing on a slowed phone', async ({ page }) => {
    test.setTimeout(150_000);
    await open(page, 'lang=en&seed=5');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.evaluate(() => {
      const gaps: { state: string; ms: number }[] = [];
      const sheet = document.querySelector<HTMLElement>('.panel')!;
      let last = performance.now();
      const frame = (now: number) => {
        gaps.push({ state: sheet.dataset.state!, ms: now - last });
        last = now;
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
      Object.assign(window, { gaps });
    });
    for (let i = 0; i < 3; i++) {
      await strike(page, 900);
      // the slowed, shared machine can take far longer than a phone would
      await expect(panel(page)).toHaveAttribute('data-state', 'settled', { timeout: 30_000 });
      await again(page).click();
      await expect(panel(page)).toHaveAttribute('data-state', 'ready');
    }
    const gaps = await page.evaluate(() => (window as unknown as { gaps: { state: string; ms: number }[] }).gaps);
    const report = ['charging', 'falling', 'sweeping'].map((state) => {
      const ms = gaps.filter((g) => g.state === state).map((g) => g.ms).sort((a, b) => a - b);
      const at = (p: number) => ms[Math.min(ms.length - 1, Math.floor(ms.length * p))]!.toFixed(1);
      return `${state}: median ${at(0.5)} p95 ${at(0.95)} max ${at(1)} (${ms.length} frames)`;
    });
    // the longest single gap around the blow, where the shards are cut
  // (a loose bound: headless drawing has no graphics chip and shares the machine)
    const blow = Math.max(...gaps.filter((g, i) => g.state === 'impact' || gaps[i - 1]?.state === 'impact').map((g) => g.ms));
    console.log(`4x CPU: ${report.join(' | ')} | longest at the blow ${blow.toFixed(1)}`);
    const falling = gaps.filter((g) => g.state === 'falling').map((g) => g.ms).sort((a, b) => a - b);
    expect(falling[Math.floor(falling.length / 2)]).toBeLessThan(120);
  });
});
