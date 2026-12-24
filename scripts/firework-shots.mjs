// Screenshots for art review. Start a preview first: npm run preview -- --port 4332 --strictPort
// Run: node scripts/firework-shots.mjs <outDir> [name ...]
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? 'shots';
const only = process.argv.slice(3);
const base = process.env.BASE_URL ?? 'http://localhost:4332';
await mkdir(out, { recursive: true });
const executablePath = existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const browser = await chromium.launch({ executablePath });

const DAY = '2026-12-30T14:00:00';
const NIGHT = '2026-12-30T22:00:00';
const LATE = '2027-01-02T22:00:00';

async function shot(name, { url = '?lang=en', now = DAY, width = 360, height = 740, dsf = 2, wait = 600 }) {
  if (only.length && !only.some((o) => name.startsWith(o))) return;
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: dsf, timezoneId: 'Asia/Dhaka' });
  page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  const join = url.includes('?') ? '&' : '?';
  await page.goto(`${base}/firework/${url}${join}now=${now}%2B06:00`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `${out}/${name}.png` });
  await page.close();
  console.log(name);
}

for (let n = 1; n <= 8; n++) {
  await shot(`day-${n}`, { url: `?lang=en&plate=${n}` });
  await shot(`night-${n}`, { url: `?lang=en&plate=${n}`, now: LATE, wait: 3600 });
}
await shot('bn-day', { url: '?lang=bn&plate=1' });
await shot('bn-night', { url: '?lang=bn&plate=8', now: LATE, wait: 3600 });
await shot('small-en', { width: 320, height: 568 });
await shot('small-bn', { url: '?lang=bn&plate=4', width: 320, height: 568 });
await shot('desktop', { width: 1280, height: 820, dsf: 1 });
await browser.close();
