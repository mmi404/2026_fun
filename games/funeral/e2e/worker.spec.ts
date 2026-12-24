/**
 * The flowers against the real Worker, run locally with the pages' own headers. Skipped until the
 * Wreath object is wired into server/ (see PROGRESS.md).
 */
import { expect, test } from '@playwright/test';

const base = `http://localhost:${Number(process.env.E2E_PORT ?? 4173) + 1000}`;
test.use({ baseURL: base, contextOptions: { reducedMotion: 'reduce' } });

const run = Date.now().toString(36);
const key = (name: string) => `${name}-${run}`.padEnd(22, 'x').slice(0, 22);

test.beforeEach(async ({ request }) => {
  const probe = await request.get(`/api/funeral/flowers/${key('probe')}`);
  test.skip(probe.status() !== 200, 'the funeral is not wired into the Worker yet');
});

test('two hundred at once, a repeat, and the cap', async ({ request }) => {
  test.setTimeout(45_000);
  const post = async (card: string, n: number) =>
    (await request.post(`/api/funeral/flowers/${card}`, {
      data: { flower: 'rose', words: 'plan', device: `device-${String(n).padStart(12, '0')}` },
      headers: { 'Sec-Fetch-Site': 'same-origin' },
    })).json();
  const card = key('crowd');
  const replies = await Promise.all(Array.from({ length: 200 }, (_, n) => post(card, n)));
  expect(new Set(replies.map((r) => r.mine.seq)).size).toBe(200);
  expect((await post(card, 3)).total).toBe(200);
  for (let from = 200; from < 520; from += 80) await Promise.all(Array.from({ length: 80 }, (_, n) => post(card, from + n)));
  const read = await (await request.get(`/api/funeral/flowers/${card}`)).json();
  expect([read.total, read.flowers.length, read.flowers[0].seq]).toEqual([520, 40, 500]);
});

test('send, visit, lay: under the content policy, with the numbers counted', async ({ page, context, browser, request }) => {
  const faults: string[] = [];
  const counts = async () => (await (await request.get('/api/funeral/counts')).json()).counts;
  const before = await counts();
  const watch = async (p: typeof page) => {
    p.on('console', (m) => m.type() === 'error' && faults.push(m.text()));
    p.on('pageerror', (e) => faults.push(e.message));
    await p.addInitScript(() => addEventListener('securitypolicyviolation', (e) => console.error('policy', e.violatedDirective, e.blockedURI)));
  };
  await watch(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/funeral/?lang=en');
  await page.locator('.arrange').first().click();
  await page.locator('#resolution').fill(`Read more books ${run.replace(/\d/g, '')}`);
  await page.locator('.proceed').click();
  if (await page.locator('.ordinary').isVisible()) await page.locator('.ordinary').click();
  await page.locator('.copy').click();
  await expect(page.locator('.status')).not.toBeEmpty();
  const url = await page.evaluate(() => navigator.clipboard.readText());

  const friend = await browser.newPage({ baseURL: base, reducedMotion: 'reduce' });
  await watch(friend);
  await friend.goto(url);
  await expect(friend.locator('.mourners')).toHaveText(/first/);
  await friend.locator('.lay').click();
  await friend.locator('.lay-it').click();
  await expect(friend.locator('.book li')).toHaveCount(1);
  await friend.goto('about:blank');
  await page.goto('about:blank');
  await expect.poll(async () => (await counts()).flowers).toBeGreaterThan(before.flowers);
  const after = await counts();
  for (const name of ['made', 'shared', 'invited']) expect(after[name]).toBeGreaterThan(before[name]);
  await friend.close();

  await page.goto(url);
  await expect(page.locator('.opening')).toHaveText('In Affectionate Remembrance of');
  await expect(page.locator('.book li')).toHaveCount(1);
  expect(faults).toEqual([]);
});
