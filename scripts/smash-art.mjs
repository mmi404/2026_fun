// Paints, from the game's own art and lettering, the pictures that stand for Smash outside it:
// the chat preview (games/smash/launch/og-smash.jpg) and the plate on the home page's table
// (games/smash/thing/plate.webp). Run after changing the art:  node scripts/smash-art.mjs
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const server = await createServer({ root, server: { port: 4313, strictPort: true }, logLevel: 'error' });
await server.listen();
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});

async function paint() {
  const load = (file) => import(`/games/smash/src/${file}.ts`);
  const [{ panel, star }, { OBJECTS }, { letter }, { seededRandom }, palette] = await Promise.all([
    load('card'),
    load('objects/index'),
    load('words'),
    import('/shared/random.ts'),
    load('art/palette'),
  ]);
  const { BLUE, CREAM, INK, ORANGE, RED, SKY, YELLOW } = palette;
  const font = 'Shrikhand, Galada, cursive';
  const bangla = 'Galada, Shrikhand, cursive';
  await Promise.all(
    [`40px ${font}`, `40px ${bangla}`, "700 20px 'Baloo Da 2'"].map((f) => document.fonts.load(f, 'Smash 2026 ভাঙো ২০২৬ তুমি কী')),
  );
  const label = { words: '', year: '2026', font };
  /** The painted bottle in eight big pieces, pushed apart. A chat shows this picture a few
      centimetres wide, where the game's thirty shards would be confetti. */
  const flying = (g, { cx, cy, tall, scale }) => {
    const object = OBJECTS.bottle;
    const unit = tall / object.tall;
    const art = object.paint(unit * scale, label);
    const [w, h] = [art.whole.width, art.whole.height];
    // points on a 3 by 5 grid, in parts of the sprite, knocked about so the breaks are jagged
    const at = [
      [[0, 0], [0.56, 0], [1, 0]],
      [[0, 0.3], [0.44, 0.36], [1, 0.27]],
      [[0, 0.55], [0.6, 0.51], [1, 0.58]],
      [[0, 0.77], [0.42, 0.74], [1, 0.73]],
      [[0, 1], [0.54, 1], [1, 1]],
    ];
    const wobble = seededRandom(7);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const quad = [at[r][c], at[r][c + 1], at[r + 1][c + 1], at[r + 1][c]].map(([x, y]) => [x * w, y * h]);
        const piece = Object.assign(document.createElement('canvas'), { width: w, height: h });
        const p = piece.getContext('2d');
        p.drawImage(art.whole, 0, 0);
        p.beginPath();
        for (const [x, y] of quad) p.lineTo(x, y);
        p.closePath();
        p.globalCompositeOperation = 'destination-in';
        p.fill();
        p.globalCompositeOperation = 'source-atop';
        p.lineJoin = 'round';
        p.lineWidth = 5 * scale;
        p.strokeStyle = CREAM;
        p.stroke();
        p.lineWidth = 2 * scale;
        p.strokeStyle = INK;
        p.stroke();
        const side = c ? 1 : -1;
        g.save();
        g.translate(cx + side * tall * (0.04 + 0.13 * wobble()), cy + (r - 1.5) * tall * 0.07 + (wobble() - 0.5) * tall * 0.07);
        g.rotate(side * (r - 1.4) * 0.09 + (wobble() - 0.5) * 0.45);
        g.drawImage(piece, -w / scale / 2, -h / scale / 2, w / scale, h / scale);
        g.restore();
      }
    }
  };
  const make = (w, h, scale) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: w * scale, height: h * scale });
    const g = canvas.getContext('2d');
    return { canvas, g };
  };
  const whole = (g, kind, cx, base, tall, turn, scale) => {
    const object = OBJECTS[kind];
    const unit = tall / object.tall;
    const art = object.paint(unit * scale, label);
    g.save();
    g.translate(cx, base);
    g.rotate(turn);
    g.drawImage(art.whole, -(object.half + 14) * unit, -(object.tall + 14) * unit, art.whole.width / scale, art.whole.height / scale);
    g.restore();
  };
  const burst = (g, at, r) => {
    star(g, at, r, 17, YELLOW);
    star(g, at, r * 0.86, 15, ORANGE);
    g.beginPath();
    g.arc(at.x, at.y, r * 0.7, 0, Math.PI * 2);
    g.fillStyle = CREAM;
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = INK;
    g.stroke();
  };
  const layout = (w, h, over) => ({
    w,
    h,
    tin: 6,
    band: 27,
    edge: 33,
    title: { y: 37, h: 100 },
    board: { y: 0, h: 0 },
    ...over,
  });

  const crumbs = (g, cx, cy, size) => {
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39996;
      const far = (40 + ((i * 37) % 44)) * size;
      g.fillStyle = ['#fff', '#D9FFE6', YELLOW, SKY][i % 4];
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const r = (k ? 3 : 6) * size;
        g.lineTo(cx + Math.cos(a) * far * 1.2 + Math.cos(a * 3 + k * 2.1) * r, cy + Math.sin(a) * far + Math.sin(a * 3 + k * 2.1) * r);
      }
      g.closePath();
      g.fill();
      g.lineWidth = 0.8;
      g.strokeStyle = INK;
      g.stroke();
    }
  };

  // the chat preview: the title, the three things, the middle one caught breaking
  const og = make(600, 315, 2);
  const wide = layout(600, 315, {
    field: { x0: 33, x1: 567, y0: 112, y1: 250 },
    floorY: 224,
    bumper: { y: 251, h: 64 },
    bottle: { cx: 300, base: 224, h: 190 },
  });
  og.g.drawImage(await panel(wide, 2), 0, 0);
  og.g.scale(2, 2);
  og.g.lineJoin = og.g.lineCap = 'round';
  burst(og.g, { x: 300, y: 176 }, 112);
  whole(og.g, 'tv', 143, 230, 104, -0.07, 2);
  whole(og.g, 'clock', 464, 228, 122, 0.1, 2);
  flying(og.g, { cx: 300, cy: 172, tall: 134, scale: 2 });
  crumbs(og.g, 300, 170, 1.1);
  letter(og.g, 'Smash 2026', { x: 92, y: 26, w: 416, h: 84 }, { font, top: YELLOW, bottom: ORANGE, lines: 1 });
  og.g.beginPath();
  og.g.roundRect(78, 263, 444, 38, 9);
  og.g.fillStyle = CREAM;
  og.g.fill();
  og.g.strokeStyle = INK;
  og.g.lineWidth = 2.4;
  og.g.stroke();
  letter(og.g, 'ভাঙো ২০২৬ · তুমি কী ভাঙবে?', { x: 86, y: 263, w: 428, h: 38 }, { font: bangla, top: RED, bottom: BLUE, keyline: CREAM, lines: 1 });

  // the home table's object: a painted tin plate off the back of a rickshaw
  const plate = make(280, 210, 2);
  const small = layout(280, 210, {
    band: 24,
    edge: 30,
    field: { x0: 30, x1: 250, y0: 58, y1: 204 },
    floorY: 168,
    bumper: { y: 204, h: 6 },
    bottle: { cx: 140, base: 168, h: 170 },
  });
  plate.g.drawImage(await panel(small, 2, false), 0, 0);
  plate.g.scale(2, 2);
  plate.g.lineJoin = plate.g.lineCap = 'round';
  burst(plate.g, { x: 140, y: 108 }, 82);
  flying(plate.g, { cx: 140, cy: 108, tall: 134, scale: 2 });
  crumbs(plate.g, 140, 108, 1);

  const fit = (canvas, type, budget) => {
    for (let q = 0.92; ; q -= 0.03) {
      const url = canvas.toDataURL(type, q);
      if (url.length * 0.75 < budget || q < 0.4) return url.split(',')[1];
    }
  };
  return { og: fit(og.canvas, 'image/jpeg', 195 * 1024), plate: fit(plate.canvas, 'image/webp', 60 * 1024) };
}

try {
  const page = await browser.newPage();
  page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
  await page.route('**/api/**', (route) => route.fulfill({ json: { counts: {} } }));
  await page.goto('http://localhost:4313/games/smash/index.html?lang=en&manual');
  await page.waitForSelector('html[data-ready]');
  const made = await page.evaluate(paint);
  for (const [name, file] of [['og', 'games/smash/launch/og-smash.jpg'], ['plate', 'games/smash/thing/plate.webp']]) {
    const bytes = Buffer.from(made[name], 'base64');
    await writeFile(resolve(root, file), bytes);
    console.log(file, Math.round(bytes.length / 1024), 'KB');
  }
} finally {
  await browser.close();
  await server.close();
}
