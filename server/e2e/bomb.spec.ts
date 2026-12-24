/** Pass the Bomb on the real Worker with its real Durable Object, under the site's own headers. */
import { expect, test, type Page } from '@playwright/test';
import { ANSWERS } from '../../games/bomb/src/server/answers';
import { EN } from '../../games/bomb/src/questions/en';

const site = `http://localhost:${Number(process.env.E2E_PORT ?? 4173) + 1000}`;

/** Taps an answer: the sensible one, or not, as the rule on the label asks. */
async function answer(page: Page, survive: boolean) {
  await page.waitForFunction(() => /"question"/.test((window as unknown as { last?: string }).last ?? ''));
  const view = JSON.parse(await page.evaluate(() => (window as unknown as { last: string }).last));
  const { id, options, flipped } = view.view.question;
  const sensible = String(ANSWERS[id as keyof typeof ANSWERS]);
  const wantSensible = survive !== Boolean(flipped);
  const pick = options.find((o: string) => (o === sensible) === wantSensible);
  const text = (EN as unknown as Record<string, readonly string[]>)[id]![Number(pick) + 1]!;
  await page.getByRole('button', { name: text, exact: true }).click();
}

test('two people, three hands and a bang, two requests each turn', async ({ browser }) => {
  const problems: string[] = [];
  const calls: string[] = [];
  const open = async () => {
    const page = await (await browser.newContext({ viewport: { width: 360, height: 740 } })).newPage();
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('request', (r) => r.url().includes('/api/bomb/') && calls.push(r.url().split('/').pop()!));
    await page.addInitScript(() => {
      const real = window.fetch;
      window.fetch = async (...args) => {
        const reply = await real(...args);
        (window as unknown as { last: string }).last = await reply.clone().text();
        return reply;
      };
    });
    return page;
  };
  const [ana, bilu] = [await open(), await open()];
  const next = (page: Page) =>
    page.evaluate(() => {
      const said = JSON.parse((window as unknown as { last: string }).last);
      return said.next as string;
    });

  await ana.goto(`${site}/bomb/?lang=en`);
  await ana.getByRole('button', { name: 'Light a bomb' }).click();
  await expect(ana.getByText('Answer like a sensible person').first()).toBeVisible();
  const { bomb } = JSON.parse(await ana.evaluate(() => (window as unknown as { last: string }).last));
  await answer(ana, true);
  await expect(ana.getByRole('button', { name: 'Pass it on' })).toBeVisible();

  let link = `${site}/bomb/?lang=en#b=${bomb}.${await next(ana)}`;
  await bilu.goto(link);
  expect(calls).toEqual(['new', 'answer']); // opening a link asks nothing of the server
  await bilu.getByRole('button', { name: 'Light it' }).click();
  await answer(bilu, true);
  await expect(bilu.getByRole('button', { name: 'Pass it on' })).toBeVisible();

  link = `${site}/bomb/?lang=en#b=${bomb}.${await next(bilu)}`;
  await ana.goto('about:blank');
  await ana.goto(link);
  await ana.getByRole('button', { name: 'Light it' }).click();
  await answer(ana, false);
  await expect(ana.getByText('BOOM!')).toBeVisible();
  expect(calls).toEqual(['new', 'answer', 'light', 'answer', 'light', 'answer']);
  expect(problems).toEqual([]);
});
