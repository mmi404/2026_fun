// Filmstrips of the smash, stepped frame by frame (?manual), from a running preview.
// Run: node scripts/smash-film.mjs <name> [lang] [width] [height] [charge ms] [times after release, ms]
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [name = 'film', lang = 'en', width = '360', height = '740', hold = '900', list = '30,100,135,200,300,450,800,2700'] = process.argv.slice(2);
const port = process.env.PORT ?? '4312';
const out = '/tmp/claude-0/s/617202605041/scratchpad/shots/smash';
await mkdir(out, { recursive: true });
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: +width, height: +height } });
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.goto(`http://localhost:${port}/smash/?lang=${lang}&seed=7&manual`);
await page.waitForSelector('html[data-ready]');
await page.waitForTimeout(300);
const run = (ms) => page.evaluate((ms) => { for (let left = ms; left > 0; left -= 1000 / 60) window.smashStage.tick(Math.min(left, 1000 / 60)); }, ms);
const frames = [];
const shot = async (label) => {
  await page.waitForTimeout(250);
  frames.push({ label, data: (await page.screenshot()).toString('base64') });
};
await run(500);
await page.evaluate(() => window.smashStage.press());
await run(+hold);
await shot(`held ${hold}`);
await page.evaluate(() => window.smashStage.release());
let at = 0;
for (const t of list.split(',').map(Number)) {
  await run(t - at);
  at = t;
  await shot(`+${t}ms`);
}
const sheet = await browser.newPage({ viewport: { width: 1500, height: 200 } });
await sheet.setContent(
  `<body style="margin:0;display:grid;grid-template-columns:repeat(5,300px);gap:2px;background:#000;font:14px monospace;color:#fff">` +
    frames.map((f) => `<figure style="margin:0"><img width="300" src="data:image/png;base64,${f.data}"><figcaption>${f.label}</figcaption></figure>`).join('') +
    `</body>`,
);
await sheet.screenshot({ path: `${out}/${name}.png`, fullPage: true });
await browser.close();
