/** The world counter: one read, one report of numbers only, never more, and fine without a server. */
import { expect, test } from '@playwright/test';
import { collectErrors, goAgain, hide, open, smashAndSettle, write } from './helpers';

const plate = '.world';

test('two requests a visit: the counts read once, the smashes reported once', async ({ page }) => {
  const sent = await open(page, 'lang=en&manual', 1203);
  await expect(page.locator(plate)).toContainText('The world has smashed');
  await expect(page.locator(plate)).toContainText('6,015 bits of 2026');
  await write(page, 'horns at dawn', 'traffic');
  await expect(page.locator(plate)).toContainText('1,203 traffic jams');
  await smashAndSettle(page);
  await expect(page.locator(plate)).toContainText('1,204 traffic jams');
  await goAgain(page);
  await smashAndSettle(page);
  await goAgain(page);
  await page.locator('.board').click();
  await page.locator('.clear').click();
  await smashAndSettle(page);
  expect(sent).toHaveLength(1);
  await hide(page);
  await hide(page);
  await expect.poll(() => sent.length).toBe(2);
  expect(sent[0]).toMatchObject({ method: 'GET', path: '/api/smash/counts' });
  expect(sent[1]).toMatchObject({ method: 'POST', path: '/api/smash/tally' });
  expect(JSON.parse(sent[1]!.body)).toEqual({ traffic: 2, other: 1 });
});

test('small totals read as a place in the queue', async ({ page }) => {
  await open(page, 'lang=en&manual', 2);
  await write(page, 'reply all', 'work');
  await smashAndSettle(page);
  await expect(page.locator(plate)).toContainText('Office headache smashed!');
  await expect(page.locator(plate)).toContainText('You are the 3rd');
});

test('an untouched world invites the first', async ({ page }) => {
  await open(page, 'lang=bn&manual', 0);
  await expect(page.locator(plate)).toContainText('তুমিই শুরু করো');
});

test('server off: the slogan, then only the player’s own count', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, 'lang=en&manual', 'off');
  await expect(page.locator('.slogan')).toBeVisible();
  await expect(page.locator(plate)).toBeHidden();
  await smashAndSettle(page);
  await expect(page.locator(plate)).toContainText('You have smashed');
  await expect(page.locator(plate)).toContainText('1 bit of 2026');
  // the refused request is all the browser may complain of
  expect(errors.filter((e) => !e.includes('Failed to load resource'))).toEqual([]);
});

test('Do Not Track: counts are read, nothing is reported', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'doNotTrack', { configurable: true, get: () => '1' }));
  const sent = await open(page, 'lang=en&manual', 50);
  await smashAndSettle(page);
  await hide(page);
  await page.waitForTimeout(200);
  expect(sent.map((s) => s.method)).toEqual(['GET']);
});
