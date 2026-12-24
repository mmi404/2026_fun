// Pastes screenshots side by side into one contact sheet.
// Run: node scripts/firework-sheet.mjs <out.png> <columns> <width of each> <file ...>
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const [out, columns, width, ...files] = process.argv.slice(2);
const executablePath = existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({ viewport: { width: Number(columns) * (Number(width) + 12) + 12, height: 100 } });
const images = await Promise.all(files.map(async (f) => (await readFile(f)).toString('base64')));
await page.setContent(
  `<body style="margin:0;padding:6px;background:#777;display:flex;flex-wrap:wrap;align-items:flex-start">` +
    images.map((b) => `<img width="${width}" style="margin:6px" src="data:image/png;base64,${b}">`).join(''),
);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
