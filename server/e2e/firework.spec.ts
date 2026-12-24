/** One Global Firework on the real Worker with its real Durable Object. */
import { expect, test } from '@playwright/test';

const site = `http://localhost:${Number(process.env.E2E_PORT ?? 4173) + 1000}`;
const token = () => crypto.randomUUID().replaceAll('-', '');

test('orders are numbered in turn, once per phone, and free text is refused', async ({ request }) => {
  const headers = { 'Sec-Fetch-Site': 'same-origin' };
  const order = (data: object) => request.post(`${site}/api/firework/order`, { headers, data });
  // -660 is the last midnight on earth, so it is still open whenever this runs before 2027
  const wish = { shell: 'willow', message: 'sleep', zone: -660, player: token() };
  const first = await (await order(wish)).json();
  expect(first).toMatchObject({ zone: -660, shell: 'willow', repeat: false });
  expect(await (await order({ ...wish, shell: 'ring' })).json()).toMatchObject({ number: first.number, shell: 'willow', repeat: true });

  const many = await Promise.all(Array.from({ length: 20 }, () => order({ ...wish, player: token() }).then((r) => r.json())));
  expect(new Set(many.map((m) => m.number)).size).toBe(20);
  expect((await order({ ...wish, player: token(), message: 'hello from me' })).status()).toBe(400);

  const sky = await request.get(`${site}/api/firework/sky/-660`);
  expect(await sky.json()).toMatchObject({ frozen: false });
  expect((await request.get(`${site}/api/firework/sky/7`)).status()).toBe(404);
});

test('a player orders on the page, under the site headers', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(e.message));
  await page.goto(`${site}/firework/?lang=en`);
  await page.getByRole('button', { name: 'Order this shell' }).click();
  await page.getByText('We made it. Somehow.').click();
  await page.getByRole('button', { name: 'Place the order' }).click();
  await expect(page.getByText('Your plate').first()).toBeVisible();
  await expect(page.getByText(/^No\. ?\d+$/).first()).toBeVisible();
  await expect(page.getByText('No number: the desk did not answer', { exact: false })).toBeHidden();
  expect(problems).toEqual([]);
});
