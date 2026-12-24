// Screenshots of the card for review. Needs a server: npx vite preview --port 4342
// Run: node scripts/funeral-shots.mjs <outdir> [port]
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const out = process.argv[2];
const port = process.argv[3] ?? '4342';
mkdirSync(out, { recursive: true });
const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});

async function shot(name, lang, { width = 360, height = 740, w = 1, scale = 2, then } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  page.on('console', (m) => m.type() === 'error' && console.log('console', m.text()));
  await page.goto(`http://localhost:${port}/funeral/?lang=${lang}`);
  await page.evaluate(() => document.fonts.ready);
  if (then) await then(page);
  await page.evaluate((v) => {
    document.querySelector('.card').style.setProperty('--w', String(v));
    dispatchEvent(new Event('resize'));
  }, w);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}/${name}.png` });
  await page.close();
}

for (const lang of ['en', 'bn']) {
  await shot(`${lang}-w100`, lang);
  await shot(`${lang}-w50`, lang, { w: 0.5 });
  await shot(`${lang}-w10`, lang, { w: 0.1 });
  await shot(`${lang}-320`, lang, { width: 320, height: 568 });
}
await shot('desktop', 'en', { width: 1200, height: 800, scale: 1 });

const LONG = {
  en: 'Wake up early, walk to the park, read twenty pages and never look at my phone',
  bn: 'প্রতিদিন ভোরে উঠে পার্কে হাঁটব, বিশ পাতা বই পড়ব আর ফোনের দিকে তাকাবই না',
};
const preview = (text, id) => (page) => page.evaluate(([t, i]) => window.funeralPreview(t, i), [text, id]);
for (const lang of ['en', 'bn']) {
  await shot(`${lang}-long`, lang, { then: preview(LONG[lang], 'study-7') });
  await shot(`${lang}-long-320`, lang, { width: 320, height: 568, then: preview(LONG[lang], 'general-9') });
  await shot(`${lang}-care`, lang, { width: 320, height: 568, then: preview('i want to die') });
  await shot(`${lang}-gym`, lang, { then: preview(lang === 'en' ? 'Go to the gym every day' : 'রোজ জিমে যাব') });
}
await browser.close();
