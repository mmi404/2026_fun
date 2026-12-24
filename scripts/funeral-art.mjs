// Draws the pictures that stand for the funeral outside it, from its own card markup, styles,
// emboss, fonts and specimen: the chat preview (games/funeral/launch/og-funeral.jpg, to be served as
// /og-funeral.jpg) and the card on the home page's table (games/funeral/thing/card.webp).
// Run after changing any of them:  node scripts/funeral-art.mjs [a folder for a 300px proof]
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { runnerImport } from 'vite';

const root = resolve(import.meta.dirname, '..');
const game = resolve(root, 'games/funeral');
const { module: emboss } = await runnerImport(resolve(game, 'src/emboss.ts'));
const { module: fate } = await runnerImport(resolve(game, 'src/fate/index.ts'));
const css = await readFile(resolve(game, 'src/style.css'), 'utf8');

const font = async (family, pack, file, style = 'normal') =>
  `@font-face { font-family: '${family}'; font-style: ${style}; src: url(data:font/woff2;base64,${(await readFile(resolve(root, `node_modules/@fontsource/${pack}/files/${file}.woff2`))).toString('base64')}); }`;
const fonts = [
  await font('Pirata One', 'pirata-one', 'pirata-one-latin-400-normal'),
  await font('Old Standard TT', 'old-standard-tt', 'old-standard-tt-latin-400-normal'),
  await font('Old Standard TT', 'old-standard-tt', 'old-standard-tt-latin-400-italic', 'italic'),
  await font('Tiro Bangla', 'tiro-bangla', 'tiro-bangla-bengali-400-normal'),
].join('\n');

const specimen = fate.fate('Wake up at 5am', 'en', 'sleep-1', true);
const head = `<!doctype html><meta charset="utf-8"><style>${css}</style><style>${fonts}
  html, body { overflow: hidden; background: none; }</style>`;

/* The card lies wide for a chat preview: the ornament on one side, large lettering on the other. */
const preview = `${head}<style>
  .ground { width: 1200px; height: 630px; min-height: 0; padding: 22px; display: block; }
  .card { width: 1156px; height: 586px; max-height: none; padding: 30px; }
  .paper { padding: 16px; }
  .rules { flex-direction: row; align-items: center; margin: 6px; padding: 0 28px 0 8px; border-width: 2px; outline: 2px solid var(--silver); outline-offset: 5px; }
  .rules > .emboss { flex: 0 0 440px; height: 420px; }
  .words { flex: 1; display: flex; flex-direction: column; align-items: center; }
  .opening { font: 400 58px/1.05 'Pirata One'; margin: 0; }
  .name { font: 400 88px/1.04 'Old Standard TT'; margin: 14px 0 12px; letter-spacing: 0.03em; }
  .died-on { font: 400 34px/1 'Old Standard TT'; border-block: 2px solid var(--silver); padding: 12px 28px; white-space: nowrap; }
  .bn { font: 400 36px/1.45 'Tiro Bangla'; margin-top: 8px; }
</style>
<div class="ground"><article class="card"><div class="paper"><div class="rules">
  <div class="emboss">${emboss.embossSvg()}</div>
  <div class="words">
    <p class="opening">In Affectionate<br>Remembrance of</p>
    <h1 class="name">Wake up<br>at 5am</h1>
    <p class="died-on">Died ${specimen.diedText}</p>
    <p class="bn" lang="bn">ভোর ৫টায় ওঠা</p>
  </div>
</div></div></article></div>`;

/* The card as it is on the page, for the home table. */
const object = `${head}<style>
  .mat { width: 372px; height: 500px; }
  .card { width: 372px; height: 500px; max-height: none; box-shadow: none; }
</style>
<div class="mat"><article class="card" style="--w: .7" data-name="short"><div class="paper"><div class="rules">
  <div class="emboss">${emboss.embossSvg()}</div>
  <p class="opening">In Affectionate Remembrance of</p>
  <h1 class="name">Wake up at 5am</h1>
  <dl class="dates"><div><dt>Born</dt><dd>${specimen.bornText}</dd></div><div><dt>Died</dt><dd>${specimen.diedText}</dd></div></dl>
  <p class="epitaph">${specimen.epitaph}</p>
</div></div></article></div>`;

const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});

/** Screenshot of a page, then re-encoded by the browser at the best quality that fits the budget. */
async function draw(html, width, height, out, { type, budget, scale = 1 }) {
  const tab = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await tab.setContent(html);
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(300);
  const shot = await tab.screenshot();
  const url = await tab.evaluate(
    async ([png, type, budget]) => {
      const image = new Image();
      image.src = png;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
      canvas.getContext('2d').drawImage(image, 0, 0);
      for (let quality = 0.9; ; quality -= 0.04) {
        const data = canvas.toDataURL(type, quality);
        if (data.length * 0.75 < budget || quality < 0.3) return data;
      }
    },
    [`data:image/png;base64,${shot.toString('base64')}`, type, budget],
  );
  await tab.close();
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  await mkdir(resolve(out, '..'), { recursive: true });
  await writeFile(out, bytes);
  console.log(out.replace(`${root}/`, ''), bytes.length);
  return url;
}

const og = await draw(preview, 1200, 630, resolve(game, 'launch/og-funeral.jpg'), { type: 'image/jpeg', budget: 190_000 });
await draw(object, 372, 500, resolve(game, 'thing/card.webp'), { type: 'image/webp', budget: 40_000, scale: 1.5 });
if (process.argv[2]) {
  const tab = await browser.newPage({ viewport: { width: 300, height: 158 } });
  await tab.setContent(`<body style="margin:0"><img width="300" src="${og}">`);
  await tab.screenshot({ path: resolve(process.argv[2], 'preview-300.png') });
}
await browser.close();
