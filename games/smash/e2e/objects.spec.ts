/** The three things: chosen below the ledge, broken each its own way, replayed, and twenty in a row. */
import { expect, test } from '@playwright/test';
import { collectErrors, goAgain, KINDS, open, panel, run, smash, smashAndSettle } from './helpers';

type Staged = { smashStage: { pieces: number; where: { x: number; y: number }[]; tick(ms: number): void } };

for (const kind of KINDS) {
  test(`${kind}: breaks into pieces that all stay on the panel, then a new one is set down`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page, 'lang=bn&manual&seed=11');
    await page.locator(`[data-kind="${kind}"]`).click();
    await expect(page.locator(`[data-kind="${kind}"]`)).toHaveAttribute('aria-pressed', 'true');
    await smashAndSettle(page);
    const where = await page.evaluate(() => (window as unknown as Staged).smashStage.where);
    expect(where.length).toBeGreaterThanOrEqual(25);
    for (const at of where) {
      expect(at.x).toBeGreaterThan(20);
      expect(at.x).toBeLessThan(300);
      expect(at.y).toBeGreaterThan(0);
      expect(at.y).toBeLessThan(470);
    }
    await goAgain(page);
    await expect(page.locator(`[data-kind="${kind}"]`)).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });
}

test('the slow replay breaks it again, the same way, and is not counted', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, 'lang=en&manual&seed=4');
  await page.locator('[data-kind="clock"]').click();
  await run(page, 500);
  await smashAndSettle(page);
  const rest = () => page.evaluate(() => (window as unknown as Staged).smashStage.where);
  const first = await rest();
  const plate = await page.locator('.world').textContent();
  await page.locator('.replay').click();
  await expect(panel(page)).toHaveAttribute('data-replay', '');
  await expect(page.locator('.slowtag')).toBeVisible();
  // at full speed it would be over by now
  await run(page, 3600);
  await expect(panel(page)).toHaveAttribute('data-state', 'falling');
  await run(page, 9000);
  await expect(panel(page)).toHaveAttribute('data-state', 'settled');
  await expect(panel(page)).not.toHaveAttribute('data-replay');
  const again = await rest();
  again.forEach((at, i) => expect(Math.hypot(at.x - first[i]!.x, at.y - first[i]!.y)).toBeLessThan(8));
  expect(await page.locator('.world').textContent()).toBe(plate);
  await expect(page.locator('.combo')).toBeEmpty();
  expect(errors).toEqual([]);
});

test('picking another thing sweeps the wreckage and brings it', async ({ page }) => {
  await open(page, 'lang=en&manual');
  await smashAndSettle(page);
  await page.locator('[data-kind="tv"]').click();
  await expect(panel(page)).toHaveAttribute('data-state', 'sweeping');
  await run(page, 700);
  await expect(panel(page)).toHaveAttribute('data-state', 'ready');
  await expect(page.locator('.hit')).toHaveAccessibleName(/television/);
});

test('a run of smashes earns its rewards', async ({ page }) => {
  await open(page, 'lang=en&manual');
  const marks = () => page.locator('.decor > *').count();
  const seen: number[] = [];
  for (let i = 1; i <= 5; i++) {
    await smash(page, 0);
    // the hammer lands
    await run(page, 120);
    if (i === 3) await expect(page.locator('.crash')).toContainText('HAT-TRICK');
    await run(page, 3600);
    seen.push(await marks());
    await goAgain(page);
  }
  await expect(page.locator('.combo')).toHaveText('×5');
  expect(seen[1]).toBe(0);
  expect(seen[2]).toBeGreaterThan(0);
  expect(seen[4]).toBeGreaterThan(seen[2]!);
});

test('twenty smashes in a row do not slow down or pile up', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, 'lang=en&manual');
  const costs: number[] = [];
  for (let i = 0; i < 20; i++) {
    await page.locator(`[data-kind="${KINDS[i % 3]}"]`).click();
    await smash(page, i % 2 ? 400 : 0);
    // the script's own work for the whole fall, the cutting of the pieces included
    costs.push(
      await page.evaluate(() => {
        const { smashStage } = window as unknown as Staged;
        const from = performance.now();
        for (let f = 0; f < 200; f++) smashStage.tick(1000 / 60);
        return (performance.now() - from) / 200;
      }),
    );
    await goAgain(page);
  }
  const average = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
  // whole rounds of the three things, so like is compared with like
  const early = average(costs.slice(0, 6));
  const late = average(costs.slice(-6));
  console.log(`twenty smashes: script work per frame ${early.toFixed(2)} ms at first, ${late.toFixed(2)} ms at the end`);
  expect(late).toBeLessThan(early * 1.5 + 1);
  expect(await page.evaluate(() => (window as unknown as Staged).smashStage.pieces)).toBe(0);
  expect(await page.locator('.glass').count()).toBe(1);
  expect(await page.locator('canvas').count()).toBe(5);
  expect(errors).toEqual([]);
});
