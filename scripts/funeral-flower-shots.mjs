// Phone screenshots of every flower state, with the server imitated in the browser.
// Needs `npm run build` and `node node_modules/vite/bin/vite.js preview --port 4341`.
//   node scripts/funeral-flower-shots.mjs <out dir> [port]
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { runnerImport } from 'vite';

const out = process.argv[2];
const port = process.argv[3] ?? 4341;
await mkdir(out, { recursive: true });
const { module: link } = await runnerImport(new URL('../games/funeral/src/link.ts', import.meta.url).pathname);
const { module: list } = await runnerImport(new URL('../games/funeral/src/flowers/list.ts', import.meta.url).pathname);
const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});

const entries = (n) => Array.from({ length: n }, (_, i) => ({ flower: list.FLOWER_IDS[(i * 5 + 1) % 6], words: list.WORD_IDS[(i * 7) % 16], seq: n - i }));
const wreath = (total) => ({ total, flowers: entries(Math.min(total, 40)) });

async function open({ lang = 'en', total = 0, size = { width: 360, height: 740 }, off = false, own = false, date, text, id = 'gym-2' }) {
  const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce', deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error('page error', e.message));
  if (date) await page.clock.setFixedTime(new Date(date));
  await page.route('**/api/funeral/flowers/**', (route) => {
    if (off) return route.fulfill({ status: 503, body: '{}' });
    if (route.request().method() === 'GET') return route.fulfill({ json: wreath(total) });
    const { flower, words } = route.request().postDataJSON();
    const sent = { flower, words, seq: total + 1 };
    return route.fulfill({ json: { total: total + 1, flowers: [sent, ...entries(Math.min(total, 39))], mine: sent } });
  });
  const words = text ?? (lang === 'en' ? 'Go to the gym' : 'রোজ জিমে যাব');
  const card = { text: words, id, confirmed: true, salt: 'AAAAAAAA' };
  if (own) await context.addInitScript((c) => localStorage.setItem('fun2026.funeral.cards', JSON.stringify([{ ...c, shared: true }])), card);
  await page.goto(`http://localhost:${port}/funeral/?lang=${lang}${link.encode({ lang, ...card })}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  return page;
}
const shot = async (page, name, full = false) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
};

const only = process.env.ONLY;
for (const lang of ['en', 'bn']) {
  for (const [tag, size] of [['', undefined], ['-320', { width: 320, height: 568 }]]) {
    if (only && !`${lang}${tag}`.match(only)) continue;
    for (const total of [0, 1, 7, 40]) {
      const page = await open({ lang, total, size });
      await shot(page, `${lang}${tag}-friend-${total}`);
      if (total === 7) await shot(page, `${lang}${tag}-friend-${total}-full`, true);
      await page.context().close();
    }
    let page = await open({ lang, total: 7, size });
    await page.locator('.lay').click();
    await shot(page, `${lang}${tag}-choose`);
    await page.locator('.lay-it').click();
    await page.waitForTimeout(500);
    await shot(page, `${lang}${tag}-laid`);
    await page.context().close();
    for (const total of [0, 7]) {
      page = await open({ lang, total, size, own: true });
      await shot(page, `${lang}${tag}-owner-${total}`);
      await page.context().close();
    }
    page = await open({ lang, size, off: true });
    await page.locator('.lay').click();
    await shot(page, `${lang}${tag}-off-choose`);
    await page.locator('.lay-it').click();
    await page.waitForTimeout(400);
    await shot(page, `${lang}${tag}-off-laid`);
    await page.goto(`http://localhost:${port}/funeral/?lang=${lang}`);
    await page.context().close();
  }
  if (only) continue;
  for (const [n, date] of [[0, '2026-12-25'], [15, '2027-01-25'], [30, '2027-03-30']]) {
    const page = await open({ lang, total: 7, date: `${date}T12:00:00` });
    await shot(page, `${lang}-border-day${n}`);
    await page.context().close();
  }
  for (const date of ['2026-12-25', '2027-01-09', '2027-01-13']) {
    const context = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(`${date}T12:00:00`));
    await context.addInitScript(() => localStorage.setItem('fun2026.funeral.cards', JSON.stringify([{ text: 'Go to the gym', id: 'gym-2', confirmed: true, salt: 'AAAAAAAA', shared: false }, { text: 'Read more books', id: 'reading-1', confirmed: true, salt: 'BBBBBBBB', shared: true }])));
    await page.goto(`http://localhost:${port}/funeral/?lang=${lang}`);
    await shot(page, `${lang}-home-${date}`);
    await page.locator('.earlier').click();
    await shot(page, `${lang}-earlier-${date}`);
    await context.close();
  }
}
await browser.close();
