// Draws the judge and the paper behind the verdict card into games/trial/art/card-art.webp,
// from the game's own scene code, filters and styles. Run after changing any of them:
//   node scripts/card-art.mjs
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { runnerImport } from 'vite';

const root = resolve(import.meta.dirname, '..');
const game = resolve(root, 'games/trial');
const { module: scene } = await runnerImport(resolve(game, 'src/scene.ts'));
const css = await readFile(resolve(game, 'src/style.css'), 'utf8');
const html = await readFile(resolve(game, 'index.html'), 'utf8');
const defs = html.match(/<svg class="defs"[\s\S]*?<\/svg>/)[0];

// one drawing unit is three card pixels; the brows land just below the story app's top bar
const page = `<!doctype html><style>${css}</style><style>
  html, body { width: 1080px; height: 1920px; overflow: hidden; display: block; min-height: 0; }
  body { background: var(--buff); }
  .paper-bg { position: absolute; inset: 0; background: var(--grain); background-size: 440px; opacity: 0.8; }
  .board { position: absolute; inset: 0; }
  .board .stage.stage {
    position: absolute; left: 0; top: -12px; width: 1080px; height: 1230px; translate: none;
    -webkit-mask-image: linear-gradient(to bottom, #000 72%, transparent 87%);
    mask-image: linear-gradient(to bottom, #000 72%, transparent 87%);
  }
  /* the accused, small and worried, under everything: story apps may cover him */
  .foot { position: absolute; left: 437px; top: 1682px; width: 206px; height: 252px; }
</style>
${defs}
<div class="paper-bg"></div>
<div class="board done" data-screen="verdict"><div class="stage">${scene.judgeScene().paint}</div></div>
<div class="foot">${scene.accusedScene()}</div>`;

const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 }, reducedMotion: 'reduce' });
await tab.setContent(page);
await tab.waitForTimeout(500);
const shot = await tab.screenshot();
const webp = await tab.evaluate(async (png) => {
  const image = new Image();
  image.src = png;
  await image.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
  canvas.getContext('2d').drawImage(image, 0, 0);
  for (let quality = 0.82; ; quality -= 0.04) {
    const url = canvas.toDataURL('image/webp', quality);
    if (url.length * 0.75 < 240_000 || quality < 0.4) return url;
  }
}, `data:image/png;base64,${shot.toString('base64')}`);
await browser.close();

const bytes = Buffer.from(webp.split(',')[1], 'base64');
await mkdir(resolve(game, 'art'), { recursive: true });
await writeFile(resolve(game, 'art/card-art.webp'), bytes);
console.log('card-art.webp', bytes.length);
