/**
 * The picture a player sends: a 1080 x 1920 label drawn on a canvas, from the page's own tiger and
 * the page's own fonts. Loaded only when there is a moment to draw.
 */
import { seededRandom } from '../../../../shared/random';
import type { Lang } from '../../../../shared/i18n';
import { siteAddress } from '../../../../shared/site';
import type { Label } from '../brand';
import { boomArt } from '../label/boom';
import { medallion } from '../label/mascot';
import { brandName } from '../label/masthead';
import { BORDER_TEXT, digits, span, strings, type Key } from '../strings';

export type Moment =
  | { kind: 'boom'; hands: number; ms?: number; quip: string }
  /** took: how long the answer took */
  | { kind: 'safe'; hands: number; took?: number };

const W = 1080;
const H = 1920;
const INK = { yellow: '#f6c21c', red: '#b81d16', black: '#17120f', paper: '#f3e6c8' };
const BIG = '"Bowlby One", "Anek Bangla"';
const READ = '"Anek Bangla"';

type Ctx = CanvasRenderingContext2D;
type Random = () => number;

/** The page's SVG art as a picture: the inks written out, since it stands alone. */
function picture(svg: string, width: number, height: number): Promise<HTMLImageElement> {
  const own = svg
    .replace(/var\(--(yellow|red|black|paper)\)/g, (_, ink: keyof typeof INK) => INK[ink])
    .replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" `);
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(own)}`;
  return image.decode().then(() => image);
}

function star(ctx: Ctx, x: number, y: number, r: number, points: number, inner: number, ink: string): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points - Math.PI / 2;
    const d = i % 2 ? r * inner : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fillStyle = ink;
  ctx.fill();
}

/** A strip of paper torn off by hand, with the black plate showing under it, out of register. */
function torn(ctx: Ctx, random: Random, x: number, y: number, w: number, h: number, ink = INK.paper): void {
  const points: [number, number][] = [];
  for (let at = 0; at <= w; at += 24) points.push([x + at + random() * 8, y + (random() - 0.5) * 20]);
  for (let at = 0; at <= h; at += 40) points.push([x + w + (random() - 0.5) * 8, y + at]);
  for (let at = w; at >= 0; at -= 24) points.push([x + at - random() * 8, y + h + (random() - 0.5) * 20]);
  for (let at = h; at >= 0; at -= 40) points.push([x + (random() - 0.5) * 8, y + at]);
  const trace = (dx: number, dy: number, fill: string) => {
    ctx.beginPath();
    for (const [px, py] of points) ctx.lineTo(px + dx, py + dy);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  trace(9, 11, INK.black);
  trace(0, 0, ink);
}

interface Lettering {
  size: number;
  face?: string;
  ink: string;
  /** the second plate, printed a little off */
  under?: string;
  room?: number;
  off?: number;
}

/** One centred line, set smaller if it would not fit. */
function words(ctx: Ctx, text: string, x: number, y: number, { size, face = BIG, ink, under, room = 860, off = 6 }: Lettering): void {
  // Bowlby has no Bangla: those words take Anek's heavy weight, never its thin one
  if (/[\u0980-\u09ff]/.test(text)) face = READ;
  const weight = face === BIG ? 400 : 800;
  const set = (px: number) => (ctx.font = `${weight} ${px}px ${face}`);
  set(size);
  const wide = ctx.measureText(text).width;
  if (wide > room) set(Math.floor((size * room) / wide));
  if (under) {
    ctx.fillStyle = under;
    ctx.fillText(text, x + off, y + off);
  }
  ctx.fillStyle = ink;
  ctx.fillText(text, x, y);
}

function wrap(ctx: Ctx, text: string, room: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(joined).width <= room) lines[lines.length - 1] = joined;
    else lines.push(word);
  }
  return lines;
}

/** The label's black border with its printed words, and the thin red rule inside. */
function frame(ctx: Ctx, rule: string): void {
  ctx.strokeStyle = INK.black;
  ctx.lineWidth = 58;
  ctx.strokeRect(45, 45, W - 90, H - 90);
  ctx.strokeStyle = rule;
  ctx.lineWidth = 7;
  ctx.strokeRect(92, 90, W - 184, H - 180);
  ctx.strokeStyle = INK.black;
  ctx.lineWidth = 2;
  ctx.strokeRect(103, 101, W - 206, H - 202);
  const side = (x: number, y: number, turn: number, text: string, length: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    words(ctx, text, 0, 0, { size: 30, ink: INK.yellow, room: length - 200 });
    const half = ctx.measureText(text).width / 2 + 36;
    for (const end of [-half, half]) star(ctx, end, 0, 15, 5, 0.45, INK.yellow);
    ctx.restore();
  };
  side(W / 2, 45, 0, BORDER_TEXT.top, W);
  side(W / 2, H - 45, 0, BORDER_TEXT.bottom, W);
  side(W - 45, H / 2, Math.PI / 2, BORDER_TEXT.right, H);
  side(45, H / 2, -Math.PI / 2, BORDER_TEXT.left, H);
  for (const x of [45, W - 45]) for (const y of [45, H - 45]) star(ctx, x, y, 25, 8, 0.55, INK.yellow);
}

/** Raw paper showing through the ink. */
function flecks(ctx: Ctx, random: Random): void {
  ctx.fillStyle = INK.paper;
  for (let i = 0; i < 2600; i++) {
    ctx.globalAlpha = 0.25 + random() * 0.45;
    ctx.fillRect(random() * W, random() * H, 1 + random() * 3.5, 1 + random() * 2.5);
  }
  ctx.globalAlpha = 1;
}

/** Sun rays from behind the tiger, out to the border. */
function rays(ctx: Ctx, x: number, y: number, count: number, ink: string): void {
  ctx.fillStyle = ink;
  const step = (Math.PI * 2) / count;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, 1500, i * step - step * 0.22, i * step + step * 0.22);
    ctx.fill();
  }
}

export async function paintCard(moment: Moment, label: Label, lang: Lang): Promise<HTMLCanvasElement> {
  const t = (key: Key) => strings[lang][key];
  const boom = moment.kind === 'boom';
  const headline = t(boom ? 'cardBoom' : 'cardSafe').split('\n');
  const brand = brandName(label, lang);
  const hands = digits(moment.hands, lang);
  const one = moment.hands === 1;
  const handsWord = t(boom ? (one ? 'cardHeld1' : 'cardHeld') : one ? 'cardHand' : 'cardHands');
  const time =
    moment.kind === 'boom'
      ? moment.ms === undefined ? undefined : ([span(moment.ms, lang), t('cardLasted')] as const)
      : moment.took === undefined ? undefined : ([span(moment.took, lang), t('cardTook')] as const);
  const line = moment.kind === 'boom' ? moment.quip : t('cardSafeLine');
  const address = siteAddress('/bomb');

  // each face asked for with the very words it will draw, so the right files are fetched
  const all = [...headline, brand, hands, handsWord, ...(time ?? []), line, t('cardGame'), t('cardFoot'), address, ...Object.values(BORDER_TEXT)].join(' ');
  const [art] = await Promise.all([
    boom ? picture(boomArt(label.seed), 940, 940) : picture(medallion(label, 'happy'), 780, 744),
    ...[`400 60px "Bowlby One"`, `800 60px "Anek Bangla"`].map((font) => document.fonts.load(font, all)),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  const random = seededRandom(label.seed);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = boom ? INK.red : INK.yellow;
  ctx.fillRect(0, 0, W, H);
  // the burst: black rays on the red; the relief: red rays low on the yellow
  ctx.save();
  ctx.beginPath();
  ctx.rect(96, 94, W - 192, H - 188);
  ctx.clip();
  ctx.globalAlpha = boom ? 0.34 : 1;
  if (boom) rays(ctx, W / 2, 950, 28, INK.black);
  ctx.restore();
  flecks(ctx, random);
  frame(ctx, boom ? INK.yellow : INK.red);

  // what this is, before anything else: a game
  torn(ctx, random, 150, 138, W - 300, 92, INK.black);
  words(ctx, t('cardGame'), W / 2, 188, { size: 42, ink: INK.yellow, room: 700 });

  const tall = lang === 'bn';
  const main = { ink: boom ? INK.yellow : INK.red, under: INK.black, off: 9, room: 850, face: tall ? READ : BIG };
  if (boom) {
    words(ctx, headline[0]!, W / 2, tall ? 342 : 330, { ...main, size: tall ? 140 : 116 });
    words(ctx, headline[1]!, W / 2, tall ? 504 : 470, { ...main, size: tall ? 140 : 116 });
    ctx.drawImage(art, (W - 940) / 2, 540, 940, 940);
  } else {
    // a short first line ("I") is held between two printed stars
    const short = headline[0]!.length < 3;
    words(ctx, headline[0]!, W / 2, tall ? 370 : 328, { ...main, size: short ? 130 : 150 });
    if (short) for (const x of [-170, 170]) star(ctx, W / 2 + x, 325, 44, 8, 0.55, INK.black);
    words(ctx, headline[1]!, W / 2, tall ? 520 : 480, { ...main, size: tall ? 160 : 156 });
    ctx.drawImage(art, (W - 780) / 2, 590, 780, 744);
  }

  // the brand on a ribbon across the picture's foot
  ctx.save();
  ctx.translate(W / 2, 1400);
  ctx.rotate(-0.035);
  torn(ctx, random, -450, -58, 900, 116, boom ? INK.yellow : INK.red);
  words(ctx, tall ? brand : brand.toUpperCase(), 0, 4, {
    size: 60, face: tall ? READ : BIG, ink: boom ? INK.red : INK.yellow, under: boom ? undefined : INK.black, off: 4, room: 830,
  });
  ctx.restore();

  // what happened, on a slip
  torn(ctx, random, 135, 1488, W - 270, 260);
  const columns: [string, string][] = [[hands, handsWord], ...(time ? [[time[0], time[1]] as [string, string]] : [])];
  columns.forEach(([value, caption], i) => {
    const x = columns.length === 1 ? W / 2 : W / 2 + (i ? 200 : -200);
    words(ctx, value, x, 1540, { size: 72, face: tall ? READ : BIG, ink: INK.black, room: 360 });
    words(ctx, caption, x, 1606, { size: 34, face: READ, ink: INK.red, room: 360 });
  });
  ctx.fillStyle = INK.black;
  if (columns.length === 2) for (let y = 1512; y < 1622; y += 22) ctx.fillRect(W / 2 - 2, y, 4, 13);
  for (let x = 180; x < W - 180; x += 26) ctx.fillRect(x, 1640, 14, 4);
  ctx.font = `800 40px ${READ}`;
  let lines = wrap(ctx, line, 750);
  if (lines.length > 1) {
    // two even lines, a little smaller, clear of the dashes above
    ctx.font = `800 34px ${READ}`;
    lines = wrap(ctx, line, Math.max(440, ctx.measureText(line).width * 0.6));
  }
  lines.forEach((text, i) => {
    ctx.fillStyle = INK.black;
    ctx.fillText(text, W / 2, 1696 + (i - (lines.length - 1) / 2) * 40);
  });

  const foot = boom ? INK.yellow : INK.black;
  words(ctx, t('cardFoot'), W / 2, address ? 1776 : 1790, { size: 29, face: READ, ink: foot, room: 820 });
  if (address) words(ctx, address, W / 2, 1807, { size: 24, face: READ, ink: foot, room: 820 });
  return canvas;
}

export async function makeCard(moment: Moment, label: Label, lang: Lang): Promise<File> {
  const canvas = await paintCard(moment, label, lang);
  const jpeg = (quality: number) =>
    new Promise<Blob>((done, fail) =>
      canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('no picture'))), 'image/jpeg', quality),
    );
  let blob = await jpeg(0.88);
  if (blob.size > 900_000) blob = await jpeg(0.74);
  return new File([blob], 'pass-the-bomb-game.jpg', { type: 'image/jpeg' });
}
