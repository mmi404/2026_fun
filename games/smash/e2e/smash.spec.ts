/** The blow itself, with the real clock and the real finger, and what it sounds like. */
import { expect, test, type Page } from '@playwright/test';
import { collectErrors, expectNoOverflow, goAgain, LANGS, open, panel, run, smash, smashAndSettle } from './helpers';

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

type Heard = { heard: { seconds: number; rate: number }[]; resumed: number };

/** Notes every recording that is started, and every try at switching the sound on. */
const listen = (page: Page) =>
  page.addInitScript(() => {
    const log = { heard: [] as { seconds: number; rate: number }[], resumed: 0 };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...when: number[]) {
      log.heard.push({ seconds: +this.buffer!.duration.toFixed(1), rate: this.playbackRate.value });
      start.apply(this, when as [number]);
    };
    const resume = AudioContext.prototype.resume;
    AudioContext.prototype.resume = function () {
      log.resumed++;
      return resume.call(this);
    };
    Object.assign(window, { log });
  });
const log = (page: Page) => page.evaluate(() => (window as unknown as { log: Heard }).log);

test('makes noise when smashed, a different one for each thing and tool, and none when muted', async ({ page }) => {
  await listen(page);
  const errors = collectErrors(page);
  await open(page, 'lang=en&manual');
  // the sound is only unlocked by a real touch
  await page.locator('.mute').click();
  await page.locator('.mute').click();
  const breaks: number[] = [];
  for (const kind of ['bottle', 'tv', 'clock']) {
    await page.locator(`[data-kind="${kind}"]`).click();
    await run(page, 800);
    await smash(page);
    const before = (await log(page)).heard.length;
    // nothing breaks until the hammer has come down
    await run(page, 40);
    expect((await log(page)).heard.length).toBe(before);
    await run(page, 80);
    const now = (await log(page)).heard.slice(before).map((h) => h.seconds);
    expect(now).toHaveLength(2);
    expect(now).toContain(0.6);
    breaks.push(Math.max(...now));
    await run(page, 3600);
    await goAgain(page);
  }
  expect(new Set(breaks).size).toBe(3);
  for (const seconds of breaks) expect(seconds).toBeGreaterThan(1.5);

  await smashAndSettle(page);
  const before = (await log(page)).heard.length;
  await page.locator('.replay').click();
  await run(page, 400);
  const slow = (await log(page)).heard.slice(before);
  expect(slow.length).toBeGreaterThan(0);
  for (const h of slow) expect(h.rate).toBeLessThan(0.5);
  await run(page, 14_000);
  await goAgain(page);

  await page.locator('.mute').click();
  const quiet = (await log(page)).heard.length;
  await smashAndSettle(page);
  expect((await log(page)).heard.length).toBe(quiet);
  expect(errors).toEqual([]);
});

test('the sound is switched on when the finger lifts, the first moment an iPhone allows it', async ({ page }) => {
  await listen(page);
  // a phone that has not yet allowed any sound
  await page.addInitScript(() => Object.defineProperty(AudioContext.prototype, 'state', { configurable: true, get: () => 'suspended' }));
  await open(page, 'lang=en');
  const box = (await page.locator('.hit').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(100);
  const pressed = (await log(page)).resumed;
  await page.mouse.up();
  expect((await log(page)).resumed).toBeGreaterThan(pressed);
  await settled(page);
});

for (const lang of LANGS) {
  test(`${lang}: the hammer can be changed for a stamp, and back`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page, `lang=${lang}&manual&seed=5`);
    const tool = page.locator('.tool');
    await expect(tool).toHaveAttribute('data-tool', 'hammer');
    const hammer = await tool.getAttribute('aria-label');
    await tool.click();
    await expect(tool).toHaveAttribute('data-tool', 'stamp');
    expect(await tool.getAttribute('aria-label')).not.toBe(hammer);
    await expectNoOverflow(page);
    await smashAndSettle(page);
    await expect(page.locator('.crash text').last()).toHaveText(lang === 'en' ? 'CANCELLED!' : 'বাতিল!');
    await tool.click();
    await expect(tool).toHaveAttribute('data-tool', 'hammer');
    await goAgain(page);
    await smashAndSettle(page);
    await expect(page.locator('.crash text').last()).toHaveText(lang === 'en' ? 'CRASH!' : 'ঝনাৎ!');
    expect(errors).toEqual([]);
  });
}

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
