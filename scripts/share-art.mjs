// Draws the pictures that stand for the game outside it, from its own scene code, filters, styles
// and fonts: the chat preview (public/og.jpg), the home screen icon (public/apple-touch-icon.png)
// and the drawing on the home page's table (games/trial/thing/sketch.webp). Run after changing any
// of them:  node scripts/share-art.mjs
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { runnerImport } from 'vite';

const root = resolve(import.meta.dirname, '..');
const game = resolve(root, 'games/trial');
const { module: scene } = await runnerImport(resolve(game, 'src/scene.ts'));
const css = (await readFile(resolve(game, 'src/style.css'), 'utf8')).replace(/@font-face\s*{[^}]*}/g, '');
const sue = await readFile(resolve(game, 'src/sue/sue.css'), 'utf8');
const html = await readFile(resolve(game, 'index.html'), 'utf8');
const defs = html.match(/<svg class="defs"[\s\S]*?<\/svg>/)[0];

const font = async (family, file, weight = 400) =>
  `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(data:font/woff2;base64,${(await readFile(resolve(root, file))).toString('base64')}); }`;
const fonts = [
  await font('Verdict', 'games/trial/fonts/verdict-en.woff2'),
  await font('Hand', 'node_modules/@fontsource/reenie-beanie/files/reenie-beanie-latin-400-normal.woff2'),
  await font('Bangla', 'node_modules/@fontsource/atma/files/atma-bengali-700-normal.woff2', 700),
].join('\n');

const shared = `<!doctype html><meta charset="utf-8"><style>${css}</style><style>${sue}</style><style>${fonts}
  html, body { margin: 0; padding: 0; overflow: hidden; display: block; min-height: 0; background: var(--buff); }
  .paper-bg { position: absolute; inset: 0; background: var(--grain); background-size: 440px; opacity: 0.8; }
  .board { position: absolute; inset: 0; overflow: hidden; }
  .board .stage.stage { position: absolute; translate: none; margin: 0; }
  .board .judge { animation: none; }
</style>${defs}<div class="paper-bg"></div>`;

// the judge as he looks at someone who has been summoned
const judge = (box) =>
  `<div class="board done" data-screen="summons"><div class="stage" style="${box}">${scene.judgeScene().paint}</div></div>`;

const chalk = (d, colour, width, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;

const preview = `${shared}<style>
  .w { position: absolute; left: 0; width: 640px; text-align: center; line-height: 1; white-space: nowrap; color: var(--ink); }
  .kicker { top: 34px; font: 76px Hand; color: var(--oxblood); rotate: -3deg; -webkit-text-stroke: 2px var(--oxblood); }
  h1 { position: absolute; top: 140px; left: 24px; width: 600px; margin: 0; text-align: center; font: 400 104px/1.04 Verdict;
    color: var(--ink); -webkit-text-stroke: 3.5px var(--ink); text-shadow: 5px 6px 0 var(--white); }
  h1 em { display: block; font-style: normal; font-size: 172px; color: var(--oxblood); -webkit-text-stroke-color: var(--oxblood); }
  .bn { top: 516px; font: 700 54px/1.3 Bangla; }
  svg.strokes { position: absolute; inset: 0; }
</style>
${judge('left: 588px; top: -4px; width: 612px; height: 697px')}
<svg class="strokes" width="1200" height="630">
  ${chalk('M70 490C200 476 380 500 570 474', '#8E2A23', 9)}${chalk('M96 506C260 496 400 508 548 494', '#8E2A23', 4, 0.8)}
  ${chalk('M22 22C300 12 800 30 1180 16', '#2A2522', 3, 0.7)}${chalk('M20 610C420 622 760 600 1182 612', '#2A2522', 3, 0.7)}
</svg>
<p class="w kicker">2026 on Trial</p>
<h1>How do you<em>plead?</em></h1>
<p class="w bn">দোষী, না নির্দোষ?</p>`;

const sketch = `${shared}<style>.board .l-bench { -webkit-mask-image: linear-gradient(#000 80%, transparent); }</style>
${judge('left: -20px; top: -8px; width: 600px; height: 683px')}`;

const face = `${shared}<style>.paper-bg { display: none; }</style>${judge('left: -105px; top: -36px; width: 390px; height: 444px')}`;

const preinstalled = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(preinstalled) ? { executablePath: preinstalled } : {});

/** Screenshot of a page, then re-encoded by the browser at the best quality that fits the budget. */
async function draw(page, width, height, out, { type, budget, scale = 1 }) {
  const tab = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await tab.setContent(page);
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(500);
  const shot = await tab.screenshot();
  const url = await tab.evaluate(
    async ([png, type, budget, w, h]) => {
      const image = new Image();
      image.src = png;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
      canvas.getContext('2d').drawImage(image, 0, 0, w, h);
      for (let quality = 0.9; ; quality -= 0.04) {
        const data = canvas.toDataURL(type, quality);
        if (type === 'image/png' || data.length * 0.75 < budget || quality < 0.3) return data;
      }
    },
    [`data:image/png;base64,${shot.toString('base64')}`, type, budget, width * scale, height * scale],
  );
  await tab.close();
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  await mkdir(resolve(root, out, '..'), { recursive: true });
  await writeFile(resolve(root, out), bytes);
  console.log(out, bytes.length);
}

await draw(preview, 1200, 630, 'public/og.jpg', { type: 'image/jpeg', budget: 190_000 });
await draw(face, 180, 180, 'public/apple-touch-icon.png', { type: 'image/png' });
await draw(sketch, 560, 620, 'games/trial/thing/sketch.webp', { type: 'image/webp', budget: 46_000 });
await browser.close();
