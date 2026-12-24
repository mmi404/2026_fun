// Screenshots and filmstrips of every state, from a running preview, with the clock stepped by hand.
// Run: node scripts/smash-shots.mjs [what] [port]   what: states, film, card, runs (default all)
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const only = process.argv[2] ?? 'all';
const port = process.argv[3] ?? '4312';
const out = '/tmp/claude-0/s/617202605041/scratchpad/shots/smash6';
await mkdir(out, { recursive: true });
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
const KINDS = ['bottle', 'tv', 'clock'];
const WORDS = { en: ['traffic', 'Mirpur Road jam'], bn: ['traffic', 'মিরপুর রোডের জ্যাম'] };

async function open(lang, width, height, count = 41, dpr = 2) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
  page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.route('**/api/smash/counts', (route) =>
    route.fulfill({ json: { counts: { work: count, exams: count, traffic: count, ex: count, other: count } } }),
  );
  await page.goto(`http://localhost:${port}/smash/?lang=${lang}&seed=7&manual`);
  await page.waitForSelector('html[data-ready]');
  await page.waitForTimeout(150);
  return page;
}
const run = (page, ms) =>
  page.evaluate((ms) => {
    for (let left = ms; left > 0.01; left -= 1000 / 60) window.smashStage.tick(Math.min(left, 1000 / 60));
  }, ms);
const smash = async (page, hold = 900) => {
  await run(page, 500);
  await page.evaluate(() => window.smashStage.press());
  await run(page, hold);
  await page.evaluate(() => window.smashStage.release());
};
async function write(page, [category, text]) {
  await page.click('.board');
  await page.click(`[data-cat="${category}"]`);
  await page.fill('#words', text);
  await page.click('.paint');
  await page.waitForTimeout(150);
}
const shot = async (page, name) => {
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${out}/${name}.png` });
};

async function sheet(frames, name, cols = 6) {
  const page = await browser.newPage({ viewport: { width: cols * 362, height: 200 } });
  await page.setContent(
    `<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},360px);gap:2px;background:#000;font:16px monospace;color:#fff">` +
      frames.map((f) => `<figure style="margin:0"><img width="360" src="data:image/png;base64,${f.data}"><figcaption>${f.label}</figcaption></figure>`).join('') +
      `</body>`,
  );
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  await page.close();
}

const sizes = [[360, 740], [320, 568]];
if (only === 'all' || only === 'states') {
  await Promise.all(
    ['en', 'bn'].flatMap((lang) =>
      sizes.map(async ([w, h]) => {
        const tag = `${lang}-${w}`;
        const page = await open(lang, w, h);
        for (const kind of KINDS) {
          await page.click(`[data-kind="${kind}"]`);
          await run(page, 600);
          await shot(page, `${tag}-${kind}-ready`);
        }
        await page.click('.board');
        await shot(page, `${tag}-sheet`);
        await page.fill('#words', 'kill myself');
        await page.click('.paint');
        await shot(page, `${tag}-sheet-kind`);
        await page.fill('#words', lang === 'en' ? 'Rafi' : 'রাফি');
        await page.click('.paint');
        await shot(page, `${tag}-sheet-name`);
        await page.click('.close');
        await write(page, WORDS[lang]);
        for (const kind of KINDS) {
          await page.click(`[data-kind="${kind}"]`);
          await run(page, 900);
          await shot(page, `${tag}-${kind}-words`);
          await smash(page);
          await run(page, 4000);
          await page.waitForSelector('.share:not([disabled])');
          await shot(page, `${tag}-${kind}-settled`);
          await page.click('.again');
          await run(page, 1200);
        }
        await page.close();
      }),
    ),
  );
}
if (only === 'all' || only === 'film') {
  for (const lang of ['en', 'bn']) {
    for (const kind of KINDS) {
      const page = await open(lang, 360, 740, 0, 1);
      await page.click(`[data-kind="${kind}"]`);
      await write(page, lang === 'en' ? ['work', 'my boss'] : ['traffic', 'ট্রাফিক জ্যাম']);
      await run(page, 500);
      await page.evaluate(() => window.smashStage.press());
      await run(page, 900);
      const frames = [{ label: 'held', data: (await page.screenshot()).toString('base64') }];
      await page.evaluate(() => window.smashStage.release());
      let at = 0;
      const times = { bottle: [40, 120, 200, 300, 450, 700, 1100, 1600, 2000, 2600, 3200], tv: [40, 250, 420, 560, 660, 700, 780, 900, 1100, 1700, 3600], clock: [40, 200, 360, 440, 520, 620, 780, 1000, 1400, 2000, 3400] }[kind];
      for (const t of times) {
        await run(page, t - at);
        at = t;
        await page.waitForTimeout(250);
        frames.push({ label: `+${t}ms`, data: (await page.screenshot()).toString('base64') });
      }
      await sheet(frames, `film-${kind}-${lang}`);
      await page.close();
    }
  }
}
if (only === 'all' || only === 'card') {
  for (const lang of ['en', 'bn']) {
    for (const kind of KINDS) {
      const page = await open(lang, 360, 740);
      await page.click(`[data-kind="${kind}"]`);
      await write(page, lang === 'en' ? ['work', 'my boss’s 11 PM texts'] : ['ex', 'পুরান স্ক্রিনশট']);
      await run(page, 500);
      await smash(page);
      await run(page, 4000);
      await page.evaluate(() => {
        navigator.share = async (d) => {
          window.sent = d.files[0];
        };
        navigator.canShare = () => true;
      });
      await page.waitForSelector('.share:not([disabled])');
      await page.click('.share');
      const data = await page.evaluate(async () => {
        const bytes = new Uint8Array(await window.sent.arrayBuffer());
        let s = '';
        for (const b of bytes) s += String.fromCharCode(b);
        return btoa(s);
      });
      await writeFile(`${out}/card-${kind}-${lang}.jpg`, Buffer.from(data, 'base64'));
      console.log(`card-${kind}-${lang}.jpg`, Math.round((data.length * 0.75) / 1024), 'KB');
      await page.close();
    }
  }
}
if (only === 'all' || only === 'runs') {
  await Promise.all(
    [['en', 360, 740], ['bn', 320, 568]].map(async ([lang, w, h]) => {
      const page = await open(lang, w, h, 2);
      for (let i = 1; i <= 10; i++) {
        await smash(page, 0);
        await run(page, 3600);
        if (i === 5 || i === 10) {
          await shot(page, `${lang}-${w}-run${i}`);
          await page.click('.replay');
          await run(page, 900);
          await shot(page, `${lang}-${w}-run${i}-replay`);
          await run(page, 12000);
        }
        await page.click('.again');
        await run(page, 700);
      }
      await shot(page, `${lang}-${w}-run10-ready`);
      await page.close();
    }),
  );
}
await browser.close();
