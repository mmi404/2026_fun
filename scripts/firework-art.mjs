// Draws the pictures that stand for the game outside it, with its own drawing code and fonts: the
// chat preview (games/firework/launch/og-firework.jpg, copied to public/ by go-live) and the object
// on the home table (games/firework/thing/plate.webp). Run after changing the art:
//   node scripts/firework-art.mjs
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');

const built = await build({
  root,
  configFile: false,
  logLevel: 'silent',
  define: { __SITE_URL__: '""' },
  build: { write: false, lib: { entry: resolve(root, 'scripts/firework-art.entry.ts'), formats: ['iife'], name: 'art' } },
});
const code = [built].flat()[0].output.find((o) => o.type === 'chunk').code;

const face = async (family, file, weight) => {
  const data = await readFile(resolve(root, 'node_modules/@fontsource', file));
  return `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(data:font/woff2;base64,${data.toString('base64')}); }`;
};
const fonts = await Promise.all(
  [500, 700].flatMap((weight) => [
    face('Shippori Mincho', `shippori-mincho/files/shippori-mincho-latin-${weight}-normal.woff2`, weight),
    face('Noto Serif Bengali', `noto-serif-bengali/files/noto-serif-bengali-bengali-${weight}-normal.woff2`, weight),
  ]),
);

const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});
const page = await browser.newPage();
await page.setContent(`<!doctype html><meta charset="utf-8"><style>${fonts.join('\n')}</style>`);
await page.addScriptTag({ content: code });
await page.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));

/** The picture at the best quality that fits the budget. */
async function draw(name, out, type, budget) {
  const url = await page.evaluate(
    ([name, type, budget]) => {
      const canvas = window.art[name]();
      for (let quality = 0.92; ; quality -= 0.04) {
        const data = canvas.toDataURL(type, quality);
        if (data.length * 0.75 < budget || quality < 0.3) return data;
      }
    },
    [name, type, budget],
  );
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  await writeFile(resolve(root, out), bytes);
  console.log(out, bytes.length);
}

await draw('preview', 'games/firework/launch/og-firework.jpg', 'image/jpeg', 190_000);
await draw('thing', 'games/firework/thing/plate.webp', 'image/webp', 46_000);
await browser.close();
