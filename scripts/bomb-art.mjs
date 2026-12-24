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
  .cracker-name { fill: var(--paper); font: 400 15px var(--big); letter-spacing: 0.08em; }
</style>`;

// the same raw-paper flecks as the page
const css = await readFile(resolve(game, 'src/style.css'), 'utf8');
const flecks = css.match(/--flecks: (url\("[^"]*"\));/)[1];

const label = { ...makeLabel(7), scheme: 'red', rays: 24, pose: 'chest' };

// the whole picture is one matchbox label; the tiger on the right, the name large enough for a thumbnail
const preview = `${base}<style>
  body { width: 1200px; height: 630px; background: var(--black); position: relative; }
  .paper { position: absolute; inset: 34px; background: var(--yellow); border: 6px solid var(--red); outline: 2px solid var(--black); outline-offset: -13px; }
  .edge { position: absolute; left: 0; width: 1200px; text-align: center; color: var(--yellow); font: 400 21px/34px var(--big); letter-spacing: 0.3em; }
  .art { position: absolute; right: 44px; top: 62px; width: 540px; height: 516px; }
  .art svg { width: 100%; height: 100%; }
  h1 { position: absolute; left: 62px; top: 66px; width: 570px; text-align: center; font: 400 92px/1.08 var(--big); color: var(--red); text-shadow: 6px 6px 0 var(--black); }
  h1 b { display: block; font-weight: 400; font-size: 168px; line-height: 1.05; }
  .game { position: absolute; left: 62px; top: 390px; width: 570px; background: var(--black); color: var(--yellow); text-align: center; font: 400 52px/88px var(--big); rotate: -2deg; box-shadow: 8px 8px 0 var(--red); }
  .bn { position: absolute; left: 62px; top: 500px; width: 570px; text-align: center; font-size: 58px; line-height: 1.4; color: var(--black); white-space: nowrap; }
</style>
<div class="paper"></div>
<p class="edge" style="top:0">SUPERIOR QUALITY</p><p class="edge" style="bottom:0;font-family:'Anek Bangla';font-weight:800">উৎকৃষ্ট মানের পটকা</p>
<div class="art">${medallion(label)}</div>
<h1>PASS THE<b>BOMB</b></h1>
<p class="game">A CRACKER GAME</p>
<p class="bn">পাস দ্য বোম গেম</p>
<div style='position:absolute;inset:0;opacity:0.45;background:${flecks.replaceAll("'", '&#39;')}'></div>`;

// a fat festival cracker with its matchbox label pasted round the middle, seen from the table
const thing = `${base}<style>body { width: 560px; height: 420px; }</style>
<svg width="560" height="420" viewBox="0 0 560 420">
  <g transform="translate(262 222) rotate(-17)">
    <path d="M196 0c50 4 34 -62 72 -66c22 -2 22 24 6 30" fill="none" stroke="var(--black)" stroke-width="11" stroke-linecap="round"/>
    <path d="M196 0c50 4 34 -62 72 -66c22 -2 22 24 6 30" fill="none" stroke="var(--paper)" stroke-width="4" stroke-dasharray="6 10"/>
    <rect x="-220" y="-72" width="420" height="144" rx="12" fill="var(--red)"/>
    <rect x="-218.5" y="-74" width="420" height="144" rx="12" fill="none" stroke="var(--black)" stroke-width="7"/>
    <path d="M-182 -72V72M162 -72V72" stroke="var(--paper)" stroke-width="22"/>
    <path d="M-154 -50H134M-154 50H134" stroke="var(--yellow)" stroke-width="4" stroke-dasharray="14 8"/>
    <ellipse cx="200" cy="0" rx="20" ry="72" fill="var(--paper)" stroke="var(--black)" stroke-width="6"/>
    <ellipse cx="200" cy="0" rx="8" ry="30" fill="var(--black)"/>
    <g transform="translate(-10 0)">
      <rect x="-112" y="-98" width="224" height="196" fill="var(--yellow)" stroke="var(--black)" stroke-width="7"/>
      <rect x="-100" y="-86" width="200" height="172" fill="none" stroke="var(--red)" stroke-width="4"/>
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
