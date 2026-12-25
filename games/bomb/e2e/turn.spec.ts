import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { seededRandom } from '../../../shared/random';
import { PRACTICE } from '../src/questions/practice';
import { create, type Bomb } from '../src/rules/engine';
import { flipped } from '../src/rules/flip';
import { ANSWERS } from '../src/server/answers';
import { deck } from '../src/server/deck';
import { fakeBombs } from '../src/server/fake';
import { SIZES, collectErrors, expectNoOverflow } from './helpers';

/* The page talks to the real handler and object code, with storage in memory. */
function api(seed?: number) {
  const clock = { ahead: 0 };
  const bombs = fakeBombs({ now: () => Date.now() + clock.ahead, ...(seed ? { random: seededRandom(seed) } : {}) });
  const calls: string[] = [];
  const replies: string[] = [];
  const serve = (context: BrowserContext) =>
    context.route('**/api/bomb/**', async (route) => {
      const request = route.request();
      const response = await bombs.handle(
        new Request(request.url(), { method: request.method(), headers: await request.allHeaders(), body: request.postData() }),
      );
      const body = await response.text();
      calls.push(new URL(request.url()).pathname.split('/').pop()!);
      replies.push(body);
      await route.fulfill({ status: response.status, contentType: 'application/json', body });
    });
  /** the newest turn of the bomb this page is on */
  const turnOf = async (page: Page) => {
    const id = await page.evaluate(() => location.hash.slice(3).split('.')[0]!);
    return (bombs.stored.get(id)!.data.get('bomb') as Bomb).turns.at(-1)!;
  };
  return { clock, calls, replies, serve, turnOf };
}
type Api = ReturnType<typeof api>;

async function phone(browser: Browser, server: Api, size: (typeof SIZES)[number] = SIZES[0]) {
  const context = await browser.newContext({ viewport: size });
  await server.serve(context);
  // the share sheet, recorded instead of shown
  await context.addInitScript(() => {
    // the counters are tested in launch.spec.ts; the static preview has nowhere to take them
    navigator.sendBeacon = () => true;
    navigator.share = async (data) => void ((window as unknown as { shared: ShareData }).shared = data!);
  });
  const page = await context.newPage();
  return { page, errors: collectErrors(page) };
}

const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();

async function pick(page: Page, server: Api, right: boolean) {
  await expect(page.locator('.choice')).toHaveCount(3);
  const turn = await server.turnOf(page);
  const sensible = String(ANSWERS[turn.questionId as keyof typeof ANSWERS]);
  const good = turn.options.filter((o) => (o === sensible) !== Boolean(turn.flipped));
  await page.locator(`.choice[data-option="${right ? good[0] : turn.options.find((o) => !good.includes(o))}"]`).click();
}

async function shared(page: Page, button: string): Promise<{ text: string; url: string }> {
  await tap(page, button);
  return page.evaluate(() => (window as unknown as { shared: { text: string; url: string } }).shared);
}

/** A seed whose chain turns the rule exactly once in its first five hands. */
const SEED = (() => {
  for (let n = 1; ; n++) {
    const { seed } = create({ now: Date.now, random: seededRandom(n), deck });
    if ([2, 3, 4].filter((hand) => flipped(seed, hand)).length === 1) return n;
  }
})();

test('two phones pass one bomb through five hands, one of them turned round', async ({ browser }) => {
  const server = api(SEED);
  const ana = await phone(browser, server);
  const bilu = await phone(browser, server, SIZES[1]);
  const words = {
    en: { light: 'Light it', pass: 'Pass it on', head: 'Someone passed you a bomb', flip: /like YOU/ },
    bn: { light: 'সলতে ধরাও', pass: 'পাস করো', head: 'তোমাকে কেউ বোম ধরিয়ে দিয়েছে', flip: /নিজের মতো/ },
  };
  await ana.page.goto('/bomb/?lang=en');
  await tap(ana.page, 'Light a bomb');

  let turned = 0;
  let firstLink = '';
  for (let hand = 0; hand < 5; hand++) {
    const [{ page }, lang] = hand % 2 ? [bilu, 'bn' as const] : [ana, 'en' as const];
    if (hand > 0) {
      await expect(page.getByRole('heading', { name: words[lang].head })).toBeVisible();
      // opening a link asks the server nothing: a chat preview cannot set it off
      expect(server.calls.length).toBe(hand * 2);
      await expectNoOverflow(page);
      await tap(page, words[lang].light);
    }
    await expect(page.locator('.choice')).toHaveCount(3);
    await expect(page.getByRole('timer')).toBeVisible();
    await expectNoOverflow(page);
    if ((await server.turnOf(page)).flipped) {
      turned++;
      await expect(page.locator('.label')).toHaveClass(/flipped/);
      await expect(page.locator('.rule-text')).toHaveText(words[lang].flip);
    } else await expect(page.locator('.label')).not.toHaveClass(/flipped/);
    await pick(page, server, hand < 4);
    if (hand === 4) break;
    await expect(page.locator('.label')).toHaveAttribute('data-screen', 'passed');
    await expectNoOverflow(page);
    const sent = await shared(page, words[lang].pass);
    expect(sent.text.length).toBeGreaterThan(10);
    expect(sent.url).toMatch(/\/bomb\/#b=[a-z2-9]{20}\.[a-z2-9]{20}$/);
    firstLink ||= sent.url;
    const next = hand % 2 ? ana.page : bilu.page;
    if (hand === 0) await next.goto(sent.url.replace('/bomb/', '/bomb/?lang=bn'));
    else await next.evaluate((hash) => (location.hash = hash), new URL(sent.url).hash);
  }
  expect(turned).toBe(1);
  expect(server.calls).toEqual(['new', 'answer', ...Array(4).fill(['light', 'answer']).flat()]);
  await expect(ana.page.getByRole('heading', { name: 'BOOM!' })).toBeVisible();
  await expect(ana.page.locator('.chain')).toContainText('Hands5');
  await expect(ana.page.locator('.quip')).not.toBeEmpty();
  for (const word of ['correct', '"seed"', 'questionId', '"holder"', '"turns"']) {
    expect(server.replies.join(), word).not.toContain(word);
  }
  // the second phone comes back to its own old turn and learns how it ended
  await bilu.page.evaluate((hash) => (location.hash = hash), new URL(firstLink).hash);
  await tap(bilu.page, 'ফাটল নাকি?');
  await expect(bilu.page.getByRole('heading', { name: 'ফেটে গেছে' })).toBeVisible();
  await expect(bilu.page.locator('.cause')).toHaveText('তোমার হাতে ফাটেনি। বড় বাঁচা বেঁচেছ।');
  expect([...ana.errors, ...bilu.errors]).toEqual([]);
});

test('a refresh during a turn gives no extra time', async ({ browser }) => {
  const server = api();
  const { page, errors } = await phone(browser, server);
  await page.goto('/bomb/?lang=en');
  await tap(page, 'Light a bomb');
  await expect(page.getByRole('timer')).toHaveText(/^(10|9)$/);
  server.clock.ahead = 7_000;
  await page.reload();
  await expect(page.getByRole('timer')).toHaveText(/^[123]$/);
  expect(server.calls).toEqual(['new', 'again']);
  await expect(page.locator('.border')).toHaveAttribute('data-burn', /^0\.[789]/);
  await pick(page, server, true);
  await expect(page.locator('.label')).toHaveAttribute('data-screen', 'passed');
  // refreshed again: the pass screen comes back from the phone, not from the server
  await page.reload();
  await expect(page.getByRole('button', { name: 'Pass it on' })).toBeVisible();
  expect(server.calls.length).toBe(3);
  await tap(page, 'Did it blow up?');
  await expect(page.locator('.said')).toHaveText('Still in one piece. Hands survived: 1.');
  // your own link cannot be lit by you, and asking after it does not offer to
  const sent = await shared(page, 'Pass it on');
  await page.evaluate((hash) => (location.hash = hash), new URL(sent.url).hash);
  await expect(page.getByRole('heading', { name: 'You threw this one' })).toBeVisible();
  await expectNoOverflow(page);
  await tap(page, 'Did it blow up?');
  await expect(page.locator('.said')).toContainText('Still in one piece');
  await expect(page.getByRole('button', { name: 'Light it' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('time runs out: it bangs, then asks once how the chain ended', async ({ browser }) => {
  const server = api();
  const { page, errors } = await phone(browser, server, SIZES[1]);
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/bomb/?lang=bn');
  await tap(page, 'একটা বোম ধরাও');
  await expect(page.locator('.choice')).toHaveCount(3);
  server.clock.ahead = 12_000;
  await page.clock.fastForward(10_500);
  await expect(page.getByRole('heading', { name: 'ধুড়ুম!' })).toBeVisible();
  await expect(page.locator('.cause')).toHaveText('সময় শেষ।');
  await page.clock.fastForward(3_000);
  await expect(page.locator('.chain')).toContainText('টিকেছে');
  expect(server.calls).toEqual(['new', 'again']);
  expect(await page.locator('.boom .bang').evaluate((n) => getComputedStyle(n).animationName)).toBe('none');
  await expect(page.getByRole('button', { name: 'নতুন বোম ধরাও' })).toBeInViewport({ ratio: 1 });
  // and a refresh shows the same ending without asking
  await page.reload();
  await expect(page.getByRole('heading', { name: 'ধুড়ুম!' })).toBeVisible();
  expect(server.calls.length).toBe(2);
  expect(errors).toEqual([]);
});

test('an answer that does not get through can be tapped again', async ({ browser }) => {
  const server = api();
  const { page } = await phone(browser, server);
  await page.route('**/api/bomb/answer', (route) => route.abort(), { times: 1 });
  await page.goto('/bomb/?lang=en');
  await tap(page, 'Light a bomb');
  await pick(page, server, true);
  await expect(page.locator('.missed')).toBeVisible();
  await pick(page, server, true);
  await expect(page.locator('.label')).toHaveAttribute('data-screen', 'passed');
});

for (const [name, answer] of [
  ['away', null],
  ['full', { status: 429, contentType: 'text/plain', body: 'Too many requests' }],
  ['missing', undefined],
] as const) {
  test(`server ${name}: a practice cracker on one phone`, async ({ page }) => {
    await page.setViewportSize(SIZES[1]);
    let asked = 0;
    page.on('request', (r) => r.url().includes('/api/') && asked++);
    // "missing" leaves the static preview to answer, which has no API at all
    if (answer !== undefined) await page.route('**/api/**', (route) => (answer ? route.fulfill(answer) : route.abort()));
    await page.goto('/bomb/?lang=en');
    await tap(page, 'Light a bomb');
    await expect(page.getByRole('heading', { name: 'The cracker shop is shut' })).toBeVisible();
    await expectNoOverflow(page);
    await tap(page, 'Play practice cracker');
    for (const right of [true, false]) {
      await expect(page.locator('.choice')).toHaveCount(3);
      const q = await page.locator('.q').textContent();
      const [good] = PRACTICE.find(([, en]) => en[0] === q)!;
      await page.locator(`.choice[data-option="${right ? good : (good + 1) % 3}"]`).click();
      if (!right) break;
      await expect(page.getByRole('heading', { name: 'Hand over the phone' })).toBeVisible();
      await expectNoOverflow(page);
      await tap(page, 'I have it. Light it');
    }
    await expect(page.locator('.boom-tag')).toContainText('Practice cracker');
    await expect(page.locator('.chain')).toContainText('Hands2');
    await expect(page.getByRole('button', { name: 'Try the real one' })).toBeInViewport({ ratio: 1 });
    expect(asked).toBe(1);
  });
}

test('a broken or swept-up link says so, and offers a new bomb', async ({ browser }) => {
  const server = api();
  const { page } = await phone(browser, server);
  await page.goto(`/bomb/?lang=en#b=${'a'.repeat(20)}.${'b'.repeat(20)}`);
  await tap(page, 'Light it');
  await expect(page.getByRole('heading', { name: 'Swept up' })).toBeVisible();
  await page.evaluate(() => (location.hash = '#b=nonsense'));
  await expect(page.getByRole('heading', { name: 'Swept up' })).toBeVisible();
  await tap(page, 'Start a new bomb');
  await expect(page.getByRole('button', { name: 'Light a bomb' })).toBeVisible();
  expect(server.calls).toEqual(['light']);
});

test('the mute choice is kept, and every Bangla word has its own font', async ({ browser }) => {
  const server = api();
  const { page, errors } = await phone(browser, server, SIZES[1]);
  await page.goto('/bomb/?lang=bn');
  const mute = page.getByRole('button', { name: 'শব্দ বন্ধ' });
  await mute.click();
  await page.reload();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'false');

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const check = async () => {
    await page.evaluate(() => document.fonts.ready);
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
      nodeId: root.nodeId,
      selector: '.print p, .print h2, .print button, .rule-text strong, .tag, .boom h2, .boom p, .boom dt, .boom dd, .boom button',
    });
    for (const nodeId of nodeIds) {
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
      expect(fonts.filter((f) => !f.isCustomFont)).toEqual([]);
    }
  };
  await tap(page, 'একটা বোম ধরাও');
  await expect(page.locator('.choice')).toHaveCount(3);
  await check();
  await pick(page, server, true);
  await expect(page.locator('.label')).toHaveAttribute('data-screen', 'passed');
  await check();
  await tap(page, 'লিংক কপি');
  await expect(page.locator('.said')).toBeVisible();
  await check();
  await page.goto('/bomb/?lang=bn&test&q=1&flip');
  await check();
  await page.goto('/bomb/?lang=bn');
  await tap(page, 'একটা বোম ধরাও');
  await pick(page, server, false);
  await expect(page.locator('.boom')).toBeVisible();
  await check();
  expect(errors).toEqual([]);
});

test('the fuse is heard while it burns and the bang when it goes off, neither when muted', async ({ browser }) => {
  const server = api();
  const { page, errors } = await phone(browser, server);
  await page.addInitScript(() => {
    const heard: { long: number; loop: boolean; over?: boolean }[] = [];
    Object.assign(window, { heard });
    const { start, stop } = AudioBufferSourceNode.prototype;
    const notes = new WeakMap<AudioBufferSourceNode, (typeof heard)[number]>();
    AudioBufferSourceNode.prototype.start = function (when?: number) {
      const note = { long: +this.buffer!.duration.toFixed(1), loop: this.loop };
      notes.set(this, note);
      heard.push(note);
      start.call(this, when);
    };
    AudioBufferSourceNode.prototype.stop = function (when?: number) {
      if (when === undefined) notes.get(this)!.over = true;
      stop.call(this, when);
    };
  });
  const heard = () => page.evaluate(() => (window as unknown as { heard: unknown[] }).heard);
  await page.goto('/bomb/?lang=en');
  await tap(page, 'Light a bomb');
  await expect(page.locator('.choice')).toHaveCount(3);
  expect(await heard()).toEqual([{ long: 1.4, loop: true }]);
  await pick(page, server, false);
  await expect(page.locator('.boom')).toBeVisible();
  // the fuse is out, and the bang rolls on
  expect(await heard()).toEqual([{ long: 1.4, loop: true, over: true }, { long: 2.4, loop: false }]);

  await tap(page, 'Start a new bomb');
  await page.locator('.mute').click();
  await tap(page, 'Light a bomb');
  // the last bomb's answers are still in the page until this one is lit
  await expect(page.locator('.label')).toHaveAttribute('data-screen', 'ask');
  await pick(page, server, false);
  await expect(page.locator('.boom')).toBeVisible();
  expect(await heard()).toHaveLength(2);
  expect(errors).toEqual([]);
});
