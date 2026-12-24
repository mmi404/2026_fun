// Screenshots of every state for review. Needs a build and a server: npx vite preview --port 4342
// Run: node scripts/funeral-shots.mjs <outdir> [port]
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const out = process.argv[2];
const port = process.argv[3] ?? '4342';
mkdirSync(out, { recursive: true });
const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});

const WORDS = {
  en: { text: 'Go to the gym every day', ask: 'be kinder', care: 'i want to die', long: 'Wake up early, walk to the park, read twenty pages and never look at my phone' },
  bn: { text: 'রোজ জিমে যাব', ask: 'রাগ কমাব', care: 'আমি আর বাঁচতে চাই না', long: 'প্রতিদিন ভোরে উঠে পার্কে হাঁটব, বিশ পাতা বই পড়ব আর ফোনের দিকে তাকাবই না' },
};

async function open(lang, { width = 360, height = 740, scale = 2 } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  page.on('console', (m) => m.type() === 'error' && console.log('console', m.text()));
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto(`http://localhost:${port}/funeral/?lang=${lang}`);
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const shot = async (page, name) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  await page.screenshot({ path: `${out}/${name}.png` });
};
const submit = async (page, text) => {
  await page.locator('.arrange:visible').click();
  await page.locator('#resolution').fill(text);
  await page.locator('.proceed').click();
};

// the share picture, and what a friend sees on opening the link
async function shared(lang) {
  for (const [tag, text] of [['', WORDS[lang].text], ['-long', WORDS[lang].long]]) {
    const page = await open(lang);
    await page.evaluate(() => {
      navigator.share = undefined;
      navigator.clipboard.writeText = async (t) => void (window.copied = t);
    });
    await submit(page, text);
    if (await page.locator('.ordinary').isVisible()) await page.locator('.ordinary').click();
    await page.waitForTimeout(3800);
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.save').click()]);
    await download.saveAs(`${out}/${lang}-8-picture${tag}.jpg`);
    await page.locator('.copy').click();
    await shot(page, `${lang}-9-copied${tag}`);
    const url = await page.evaluate(() => window.copied);
    for (const [size, at] of [[{}, ''], [{ width: 320, height: 568 }, '-320']]) {
      const friend = await open(lang, size);
      await friend.goto(url);
      await shot(friend, `${lang}-9-friend${tag}${at}`);
      await friend.close();
    }
    await page.close();
  }
  const page = await open(lang);
  await page.goto(`http://localhost:${port}/funeral/?lang=${lang}#f=brokenz`);
  await shot(page, `${lang}-9-broken`);
  await page.close();
}

async function run(lang) {
  const w = WORDS[lang];
  for (const [tag, size] of [['', {}], ['-320', { width: 320, height: 568 }]]) {
    let page = await open(lang, size);
    await shot(page, `${lang}${tag}-1-home`);
    await page.locator('.arrange:visible').click();
    await shot(page, `${lang}${tag}-2-form`);
    await page.locator('#resolution').fill(w.long + ' ' + w.long);
    await page.locator('.proceed').click();
    await page.waitForTimeout(4000);
    await shot(page, `${lang}${tag}-7-long-result`);
    await page.close();

    page = await open(lang, size);
    await submit(page, w.text);
    if (!tag) {
      // frozen at exact moments, so the frames do not depend on how long a screenshot takes
      for (const at of [300, 1100, 1900, 2600]) {
        await page.evaluate((t) => document.getAnimations().forEach((a) => (a.pause(), (a.currentTime = t))), at);
        await page.screenshot({ path: `${out}/${lang}-3-press-${at}.png` });
      }
      await page.evaluate(() => document.getAnimations().forEach((a) => a.play()));
    }
    await page.waitForTimeout(3800);
    await shot(page, `${lang}${tag}-4-result`);
    await page.close();

    for (const [name, text] of [['5-ask', w.ask], ['6-care', w.care]]) {
      page = await open(lang, size);
      await submit(page, text);
      await shot(page, `${lang}${tag}-${name}`);
      await page.close();
    }
  }
}
await Promise.all(['en', 'bn'].flatMap((lang) => [run(lang), shared(lang)]));
await browser.close();
