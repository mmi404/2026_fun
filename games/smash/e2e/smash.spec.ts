/** The blow itself, with the real clock and the real finger, and what it sounds like. */
import { expect, test, type Page } from '@playwright/test';
import { collectErrors, expectNoOverflow, goAgain, LANGS, open, panel, run, smash, smashAndSettle, type Staged } from './helpers';

const settled = (page: Page) => expect(panel(page)).toHaveAttribute('data-state', 'settled', { timeout: 6000 });

async function strike(page: Page, hold: number): Promise<void> {
  const box = (await page.locator('.hit').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7);
  await page.mouse.down();
  if (hold) await page.waitForTimeout(hold);
  await page.mouse.up();
}

test('in real time: hold, tap and keys all smash, and it comes back', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, 'lang=en');
  await strike(page, 500);
  const released = Date.now();
  await settled(page);
  // headless frames on a shared machine run a little long
  expect(Date.now() - released).toBeLessThan(5000);
  await page.locator('.again').click();
  await expect(panel(page)).toHaveAttribute('data-state', 'ready');
  await page.locator('.hit').focus();
  await page.keyboard.down('Space');
  await expect(panel(page)).toHaveAttribute('data-state', 'charging');
  await page.keyboard.up('Space');
  await settled(page);
  await expect(page.locator('.again')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(panel(page)).toHaveAttribute('data-state', 'ready');
  await expect(page.locator('.hit')).toBeFocused();
  expect(errors).toEqual([]);
});

for (const lang of LANGS) {
  test(`${lang}: a smash leaves the pieces on the floor and the buttons on screen`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page, `lang=${lang}&manual&seed=3`);
    await smashAndSettle(page);
    const shards = Number(await panel(page).getAttribute('data-shards'));
    expect(shards).toBeGreaterThanOrEqual(25);
    expect(shards).toBeLessThanOrEqual(45);
    for (const b of ['.again', '.replay', '.share']) await expect(page.locator(b)).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.crash')).toBeVisible();
    await expectNoOverflow(page);
    await goAgain(page);
    await expect(page.locator('.hint')).toBeInViewport({ ratio: 1 });
    await expectNoOverflow(page);
    expect(errors).toEqual([]);
  });
}

test('makes noise when smashed, a different one for each thing, and none when muted', async ({ page }) => {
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
  await open(page, 'lang=en&manual');
  // the sound is only unlocked by a real touch
  await page.locator('.mute').click();
  await page.locator('.mute').click();
  const heard: number[] = [];
  for (const kind of ['bottle', 'tv', 'clock']) {
    await page.locator(`[data-kind="${kind}"]`).click();
    await run(page, 800);
    // the voices struck at the blow itself; what lands afterwards is left to chance
    await run(page, 500);
    await page.evaluate(() => (window as unknown as Staged).smashStage.press());
    await run(page, 900);
    const before = await started();
    await page.evaluate(() => (window as unknown as Staged).smashStage.release());
    heard.push((await started()) - before);
    await run(page, 3600);
    await goAgain(page);
  }
  for (const n of heard) expect(n).toBeGreaterThan(20);
  expect(new Set(heard).size).toBe(3);
  await page.locator('.mute').click();
  const before = await started();
  await smashAndSettle(page);
  expect(await started()).toBe(before);
  expect(errors).toEqual([]);
});

test('reduced motion: no jolt, no racing picture, the pieces still fall and settle', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'lang=en&manual');
  await page.evaluate(() => {
    const moved: string[] = [];
    const sheet = document.querySelector<HTMLElement>('.panel')!;
    new MutationObserver(() => sheet.style.transform && moved.push(sheet.style.transform)).observe(sheet, {
      attributes: true,
      attributeFilter: ['style'],
    });
    Object.assign(window, { moved });
  });
  for (const kind of ['bottle', 'tv']) {
    await page.locator(`[data-kind="${kind}"]`).click();
    await run(page, 500);
    await smash(page);
    await run(page, 3600);
    await expect(panel(page)).toHaveAttribute('data-state', 'settled');
    await page.locator('.again').click();
    await expect(panel(page)).toHaveAttribute('data-state', 'ready');
  }
  expect(await page.evaluate(() => (window as unknown as { moved: string[] }).moved)).toEqual([]);
});

test.describe('on a slowed, dense screen', () => {
  test.use({ deviceScaleFactor: 2 });

  test('frame times while smashing on a slowed phone', async ({ page }) => {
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
    await strike(page, 600);
    // the slowed, shared machine can take far longer than a phone would
    await expect(panel(page)).toHaveAttribute('data-state', 'settled', { timeout: 30_000 });
    const gaps = await page.evaluate(() => (window as unknown as { gaps: { state: string; ms: number }[] }).gaps);
    const falling = gaps.filter((g) => g.state === 'falling').map((g) => g.ms).sort((a, b) => a - b);
    const median = falling[Math.floor(falling.length / 2)]!;
    console.log(`4x CPU, falling: median ${median.toFixed(1)} ms over ${falling.length} frames`);
    // a loose bound: headless drawing has no graphics chip and shares the machine
    expect(median).toBeLessThan(120);
  });
});
