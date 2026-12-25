// Draws the pictures that stand for Pass the Bomb outside its page, from the game's own tiger,
// cracker, names and fonts: the chat preview (games/bomb/launch/og-bomb.jpg) and the cracker on the
// home table (games/bomb/thing/cracker.webp). Run after changing any of them:  node scripts/bomb-art.mjs
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { runnerImport } from 'vite';

const root = resolve(import.meta.dirname, '..');
const game = resolve(root, 'games/bomb');
const load = async (path) => (await runnerImport(resolve(game, `src/${path}.ts`))).module;
const [{ medallion, cracker }, { makeLabel }] = await Promise.all([load('label/mascot'), load('brand')]);

const face = async (family, pkg, file, weight) =>
  `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(data:font/woff2;base64,${(await readFile(resolve(root, `node_modules/@fontsource/${pkg}/files/${file}.woff2`))).toString('base64')}); }`;
const fonts = (
  await Promise.all([
    face('Bowlby One', 'bowlby-one', 'bowlby-one-latin-400-normal', 400),
    face('Anek Bangla', 'anek-bangla', 'anek-bangla-bengali-800-normal', 800),
    face('Anek Bangla', 'anek-bangla', 'anek-bangla-latin-800-normal', 800),
  ])
).join('\n');

const base = `<!doctype html><meta charset="utf-8"><style>${fonts}
  :root { --yellow: #f6c21c; --red: #b81d16; --black: #17120f; --paper: #f3e6c8; --big: 'Bowlby One', 'Anek Bangla'; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { overflow: hidden; font-family: 'Anek Bangla'; font-weight: 800; }
  svg { display: block; overflow: visible; }
  .flicker { animation: none; }
  .cracker-name { fill: var(--paper); font: 400 23px var(--big); letter-spacing: 0.06em; }
</style>`;

const label = { ...makeLabel(7), ink: 'red', pose: 'chest' };

// plain yellow; the tiger on the right, the name large enough for a thumbnail
const preview = `${base}<style>
  body { width: 1200px; height: 630px; background: var(--yellow); position: relative; }
  .art { position: absolute; right: 24px; top: 30px; width: 598px; height: 570px; }
  .art svg { width: 100%; height: 100%; }
  h1 { position: absolute; left: 40px; top: 86px; width: 540px; text-align: center; font: 400 82px/1.08 var(--big); color: var(--red); }
  h1 b { display: block; font-weight: 400; font-size: 146px; line-height: 1.05; }
  .game { position: absolute; left: 40px; top: 376px; width: 540px; color: var(--black); text-align: center; font: 400 50px/88px var(--big); }
  .bn { position: absolute; left: 40px; top: 468px; width: 540px; text-align: center; font-size: 58px; line-height: 1.4; color: var(--black); white-space: nowrap; }
</style>
<div class="art">${medallion(label)}</div>
<h1>PASS THE<b>BOMB</b></h1>
<p class="game">A CRACKER GAME</p>
<p class="bn">পাস দ্য বোম গেম</p>`;

// a fat festival cracker with its matchbox label pasted round the middle, seen from the table
const thing = `${base}<style>body { width: 560px; height: 420px; }</style>
<svg width="560" height="420" viewBox="0 0 560 420">
  <g transform="translate(262 222) rotate(-17)">
    <path d="M196 0c50 4 34 -62 72 -66c22 -2 22 24 6 30" fill="none" stroke="var(--black)" stroke-width="11" stroke-linecap="round"/>
    <rect x="-220" y="-72" width="420" height="144" rx="12" fill="var(--red)" stroke="var(--black)" stroke-width="7"/>
    <path d="M-182 -72V72M162 -72V72" stroke="var(--paper)" stroke-width="22"/>
    <ellipse cx="200" cy="0" rx="20" ry="72" fill="var(--paper)" stroke="var(--black)" stroke-width="6"/>
    <ellipse cx="200" cy="0" rx="8" ry="30" fill="var(--black)"/>
    <g transform="translate(-10 0)">
      <rect x="-112" y="-98" width="224" height="196" fill="var(--yellow)" stroke="var(--black)" stroke-width="7"/>
      <g transform="translate(0 10) scale(0.52)">${medallion(label).replace('<svg ', '<svg x="-172" y="-164" width="344" height="328" ')}</g>
    </g>
  </g>
</svg>`;

const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});

/** Screenshot of a page, then re-encoded by the browser at the best quality that fits the budget. */
async function draw(page, width, height, out, { type, budget }) {
  const tab = await browser.newPage({ viewport: { width, height } });
  await tab.setContent(page);
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(300);
  const shot = await tab.screenshot({ omitBackground: type === 'image/webp' });
  const url = await tab.evaluate(
    async ([png, type, budget]) => {
      const image = new Image();
      image.src = png;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
      canvas.getContext('2d').drawImage(image, 0, 0);
      for (let quality = 0.92; ; quality -= 0.04) {
        const data = canvas.toDataURL(type, quality);
        if (data.length * 0.75 < budget || quality < 0.3) return data;
      }
    },
    [`data:image/png;base64,${shot.toString('base64')}`, type, budget],
  );
  await tab.close();
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  await mkdir(resolve(root, out, '..'), { recursive: true });
  await writeFile(resolve(root, out), bytes);
  console.log(out, bytes.length);
}

await draw(preview, 1200, 630, 'games/bomb/launch/og-bomb.jpg', { type: 'image/jpeg', budget: 190_000 });
await draw(thing, 560, 420, 'games/bomb/thing/cracker.webp', { type: 'image/webp', budget: 46_000 });
await browser.close();
