// Screenshots of every state, against the in-memory API (the same handler code as the server).
// Start a preview first:  npm run build && npx vite preview --port 4322 --strictPort
// then: node scripts/bomb-shots.mjs <outdir> [port]
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { runnerImport } from 'vite';

const [out = 'shots', port = '4322'] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '..');
const load = async (path) => (await runnerImport(resolve(root, `games/bomb/src/${path}.ts`))).module;
const { fakeBombs } = await load('server/fake');
const { ANSWERS } = await load('server/answers');
const base = `http://localhost:${port}/bomb/`;
const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});
await mkdir(out, { recursive: true });

const bombs = fakeBombs();
const api = async (route) => {
  const request = route.request();
  const response = await bombs.handle(
    new Request(request.url(), { method: request.method(), headers: await request.allHeaders(), body: request.postData() }),
  );
  await route.fulfill({ status: response.status, contentType: 'application/json', body: await response.text() });
};

async function phone(size, lang, down = false) {
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await context.route('**/api/bomb/**', down ? (route) => route.abort() : api);
  // the static preview has nowhere to take the counters
  await context.addInitScript(() => (navigator.sendBeacon = () => true));
  const page = await context.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  page.on('console', (m) => m.type() === 'error' && !down && console.log('CONSOLE', m.text()));
  await page.goto(`${base}?lang=${lang}&label=7`, { waitUntil: 'networkidle' });
  return page;
}
const shot = async (page, name) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${name}.png` });
};
const choose = async (page, right) => {
  const link = await page.evaluate(() => location.hash.slice(3).split('.'));
  const turn = bombs.stored.get(link[0]).data.get('bomb').turns.find((t) => t.token === link[1]);
  const sensible = String(ANSWERS[turn.questionId]);
  const good = turn.options.filter((o) => (o === sensible) !== Boolean(turn.flipped));
  const pick = right ? good[0] : turn.options.find((o) => !good.includes(o));
  await page.locator(`.choice[data-option="${pick}"]`).click();
};
const button = (page, i = 0) => page.locator('.actions button, .boom-actions button').filter({ visible: true }).nth(i);

const SIZES = { big: { width: 360, height: 740 }, small: { width: 320, height: 568 } };
await Promise.all(
  Object.entries(SIZES).flatMap(([size, viewport]) =>
    ['en', 'bn'].map(async (lang) => {
      const name = (state) => `${size}-${lang}-${state}`;
      const a = await phone(viewport, lang);
      await shot(a, name('01-home'));
      await button(a).click();
      await a.locator('.choice').first().waitFor();
      await a.waitForTimeout(2600);
      await shot(a, name('02-ask'));
      await choose(a, true);
      await a.locator('[data-screen="passed"]').waitFor();
      await shot(a, name('03-passed'));
      await button(a, 2).click();
      await shot(a, name('04-notyet'));
      const slipUrl = await a.evaluate(() => JSON.parse(localStorage.getItem('fun2026.bomb.turns')));
      const link = `${base}?lang=${lang}#b=${await a.evaluate(() => location.hash.slice(3).split('.')[0])}.${slipUrl.at(-1)[0]}`;
      const b = await phone(viewport, lang);
      await b.goto(link);
      await shot(b, name('05-ready'));
      await button(b).click();
      await b.locator('.choice').first().waitFor();
      await choose(b, false);
      await b.locator('.boom').waitFor();
      await shot(b, name('06-boom'));
      const c = await phone(viewport, lang);
      await c.goto(link);
      await button(c).click();
      await c.waitForTimeout(600);
      await shot(c, name('07-blown-already'));
      await c.goto(`${base}?lang=${lang}#b=${'a'.repeat(20)}.${'a'.repeat(20)}`);
      await button(c).click();
      await c.waitForTimeout(500);
      await shot(c, name('08-gone'));
      await a.goto(link);
      await shot(a, name('09-own'));
      const d = await phone(viewport, lang);
      for (const [state, q] of [['10-flip', 1], ['11-flip-long', 26]]) {
        await d.goto(`${base}?lang=${lang}&label=14&test&q=${q}&flip&burn=0.45`);
        await d.evaluate(() => window.bombTest.burn(0.45));
        await shot(d, name(state));
      }
      await d.goto(`${base}?lang=${lang}&label=3&test&q=2`);
      await d.evaluate(() => window.bombTest.burn(0.8));
      await shot(d, name('12-burnt'));
      const e = await phone(viewport, lang, true);
      await button(e).click();
      await e.locator('[data-screen="down"]').waitFor();
      await shot(e, name('13-down'));
      await button(e).click();
      await e.locator('.choice').first().waitFor();
      await shot(e, name('14-practice'));
      await e.locator('.boom').waitFor({ timeout: 15_000 });
      await shot(e, name('15-timeout'));
    }),
  ),
);
await browser.close();
