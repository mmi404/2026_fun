// Screenshots of the label for review. Start a preview first:
//   npm run build && npx vite preview --port 4322 --strictPort
// then: node scripts/bomb-shots.mjs <outdir> [port]
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [out = 'shots', port = '4322'] = process.argv.slice(2);
const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});
const shots = [
  ['a-en', 'lang=en&label=1', 360, 740],
  ['b-bn', 'lang=bn&label=2', 360, 740],
  ['c-en', 'lang=en&label=5', 360, 740],
  ['d-bn', 'lang=bn&label=9', 360, 740],
  ['burn-30', 'lang=en&label=1&burn=0.3', 360, 740],
  ['burn-70', 'lang=bn&label=2&burn=0.7', 360, 740],
  ['small-en', 'lang=en&label=4', 320, 568],
  ['small-bn', 'lang=bn&label=7', 320, 568],
  ['ask-en', 'lang=en&label=1&test&q=0', 360, 740],
  ['ask-bn', 'lang=bn&label=2&test&q=5', 360, 740],
  ['ask-small-en', 'lang=en&label=4&test&q=2', 320, 568],
  ['ask-small-bn', 'lang=bn&label=7&test&q=26', 320, 568],
  ['desktop', 'lang=en&label=3', 1280, 800],
];
for (const [name, query, width, height] of shots) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.goto(`http://localhost:${port}/bomb/?${query}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}/${name}.png` });
  await page.close();
}
await browser.close();
