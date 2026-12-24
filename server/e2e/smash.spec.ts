/** Smash's world count on the real Worker. */
import { expect, test } from '@playwright/test';

const site = `http://localhost:${Number(process.env.E2E_PORT ?? 4173) + 1000}`;

test('smashes add up, and only the five kinds are counted', async ({ request }) => {
  const headers = { 'Sec-Fetch-Site': 'same-origin', 'Content-Type': 'application/json' };
  const counts = async () => (await (await request.get(`${site}/api/smash/counts`)).json()).counts;
  const before = (await counts()).traffic ?? 0;
  const sent = await Promise.all(
    Array.from({ length: 10 }, () => request.post(`${site}/api/smash/tally`, { headers, data: { traffic: 3 } })),
  );
  expect(sent.every((r) => r.ok())).toBe(true);
  expect((await counts()).traffic).toBe(before + 30);
  expect((await request.post(`${site}/api/smash/tally`, { headers, data: { 'my boss': 1 } })).status()).toBe(400);
  // a visit can add 200 at most, whatever it claims
  await request.post(`${site}/api/smash/tally`, { headers, data: { traffic: 9999 } });
  expect((await counts()).traffic).toBe(before + 230);
});
