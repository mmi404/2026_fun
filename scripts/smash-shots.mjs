// Screenshots of the smash page from a running preview. Run: node scripts/smash-shots.mjs [port]
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const port = process.argv[2] ?? '4312';
const out = '/tmp/claude-0/s/617202605041/scratchpad/shots/smash';
await mkdir(out, { recursive: true });
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
for (const lang of ['en', 'bn']) {
  for (const [width, height] of [[360, 740], [320, 568]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
    page.on('pageerror', (e) => console.log('pageerror:', e.message));
    await page.goto(`http://localhost:${port}/smash/?lang=${lang}&seed=7`);
    await page.waitForSelector('html[data-ready]');
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${lang}-${width}.png` });
    await page.close();
  }
}
await browser.close();
