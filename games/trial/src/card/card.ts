/**
 * Draws the verdict card on a canvas: the pre-rendered judge and paper (art/card-art.webp, see
 * scripts/card-art.mjs) with the words set in the game's own fonts. Loaded only after a confession.
 * No SVG filters here: Safari cannot be trusted with them on a canvas.
 */
import { siteAddress } from '../../../../shared/site';
import artUrl from '../../art/card-art.webp';
import { HEIGHT, WIDTH, layoutCard, type Block, type CardContent } from './layout';

/** The words the court supplies; the address printed under them is filled in here. */
export type Words = Omit<CardContent, 'address'>;

const INK = '#2a2522';
// the accused's own colour, for the accused's own words
const BLUE = '#2f4c6b';
const WHITE = '#f7f1e4';
const OXBLOOD = '#8e2a23';
const BUFF = '#cbb591';

let art: Promise<HTMLImageElement | undefined> | undefined;
/** The drawing, or nothing if it cannot be had (a failure is tried again next time). */
export function loadArt(): Promise<HTMLImageElement | undefined> {
  return (art ??= new Promise((done) => {
    const image = new Image();
    const give = (result: HTMLImageElement | undefined) => {
      clearTimeout(patience);
      if (!result) art = undefined;
      done(result);
    };
    const patience = setTimeout(give, 8000);
    image.onload = () => give(image);
    image.onerror = () => give(undefined);
    image.src = artUrl;
  }));
}

/** A fixed scatter, so the same verdict always gives the same picture. */
function scatter(seed: number): () => number {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

/** Loose strands of chalk or pencil along a slightly crooked line. */
function strands(
  ctx: CanvasRenderingContext2D,
  random: () => number,
  [x1, y1, x2, y2]: [number, number, number, number],
  { colour, width, alpha, count, spread }: { colour: string; width: number; alpha: number; count: number; spread: number },
): void {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const off = () => (random() - 0.5) * spread;
    ctx.globalAlpha = alpha * (0.6 + random() * 0.4);
    ctx.lineWidth = width * (0.5 + random());
    ctx.beginPath();
    ctx.moveTo(x1 + off() * 2, y1 + off());
    ctx.quadraticCurveTo((x1 + x2) / 2 + off() * 2, (y1 + y2) / 2 + off(), x2 + off() * 2, y2 + off());
    ctx.stroke();
  }
  ctx.restore();
}

/** Without the drawing: an artist's blocked-in tone where he would have sat, and the words move up. */
function bareBoard(ctx: CanvasRenderingContext2D): void {
  const random = scatter(2026);
  const chalk = (from: [number, number, number, number], colour: string, alpha: number) =>
    strands(ctx, random, from, { colour, width: 9, alpha, count: 26, spread: 90 });
  chalk([90, 520, 330, 150], WHITE, 0.24);
  chalk([760, 140, 990, 500], WHITE, 0.2);
  chalk([70, 780, 260, 520], BLUE, 0.1);
  chalk([880, 560, 1000, 900], INK, 0.07);
  chalk([180, 1780, 900, 1740], WHITE, 0.2);
}

function guilty(ctx: CanvasRenderingContext2D, block: Block): void {
  const random = scatter(31);
  const half = ctx.measureText(block.lines[0]!).width / 2;
  ctx.save();
  ctx.translate(WIDTH / 2, block.y + block.h / 2);
  ctx.rotate((-6 * Math.PI) / 180);
  // a broad rub of white pastel, so the word stands off the dark bench
  strands(ctx, random, [-half - 10, 20, half + 10, 0], { colour: WHITE, width: 16, alpha: 0.26, count: 70, spread: 170 });
  ctx.textBaseline = 'middle';
  const text = block.lines[0]!;
  const bangla = block.font.includes('Atma');
  const drop = bangla ? 12 : 6;
  const under = bangla ? 0.43 : 0.47;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 26;
  ctx.strokeText(text, 0, drop);
  ctx.fillStyle = INK;
  ctx.fillText(text, 8, drop + 9);
  ctx.fillStyle = ctx.strokeStyle = OXBLOOD;
  ctx.lineWidth = 6;
  ctx.fillText(text, 0, drop);
  ctx.strokeText(text, 0, drop);
  // two hard strokes under it
  strands(ctx, random, [-half * 0.9, block.h * under, half * 0.95, block.h * (under - 0.08)], { colour: OXBLOOD, width: 4, alpha: 0.85, count: 5, spread: 12 });
  ctx.restore();
}

function words(ctx: CanvasRenderingContext2D, block: Block): void {
  const random = scatter(block.role.length * 977);
  const centre = block.x + block.w / 2;
  ctx.fillStyle = block.role === 'label' ? OXBLOOD : block.role === 'confession' ? BLUE : INK;
  block.lines.forEach((text, i) => {
    const middle = block.y + block.lineHeight * (i + 0.5);
    const half = ctx.measureText(text).width / 2;
    if (block.role === 'confession') {
      // written on the ruled lines of the witness box
      const rule = block.y + block.lineHeight * (i + 0.9);
      strands(ctx, random, [centre - half - 14, rule + 2, centre + half + 14, rule - 2], { colour: WHITE, width: 3.5, alpha: 0.9, count: 3, spread: 6 });
    }
    ctx.fillText(text, centre, middle);
    // a second pass thickens the thin handwriting enough to survive a small screen
    if (block.role !== 'sentence' && block.role !== 'address') {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = block.size / (block.role === 'confession' ? 30 : block.role === 'charge' ? 40 : 55);
      ctx.strokeText(text, centre, middle);
    }
    if (block.role === 'label') {
      for (const side of [-1, 1]) {
        strands(ctx, random, [centre + side * (half + 24), middle + 4, centre + side * (half + 190), middle], { colour: OXBLOOD, width: 2.5, alpha: 0.8, count: 3, spread: 7 });
      }
    }
    if (block.role === 'invite' && i === block.lines.length - 1) {
      strands(ctx, random, [centre - half, block.y + block.h - 2, centre + half, block.y + block.h - 8], { colour: INK, width: 2.5, alpha: 0.7, count: 3, spread: 6 });
    }
  });
}

export async function paintCard(supplied: Words): Promise<HTMLCanvasElement> {
  const content: CardContent = { ...supplied, address: siteAddress('/trial') };
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');

  // every face asked for with the very words it will draw, so the right files are fetched
  const everything = Object.values(content).join(' ') + '“”·';
  const [image] = await Promise.all([
    loadArt(),
    ...['40px "Trial Verdict"', '40px "Reenie Beanie"', '400 40px Atma', '700 40px Atma', '40px "Tiro Bangla"']
      .filter((font) => content.lang === 'bn' || font !== '700 40px Atma')
      .map((font) => document.fonts.load(font, everything).catch(() => [])),
  ]);

  const blocks = layoutCard(content, (text, font) => {
    ctx.font = font;
    return ctx.measureText(text).width;
  });

  ctx.fillStyle = BUFF;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (image) ctx.drawImage(image, 0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (!image) bareBoard(ctx);
  for (const block of blocks) {
    // with no judge above them the words take the middle of the board
    if (!image) block.y -= block.role === 'invite' || block.role === 'address' ? 80 : 240;
    ctx.font = block.font;
    if (block.role === 'guilty') guilty(ctx, block);
    else words(ctx, block);
  }
  return canvas;
}

export async function makeCard(content: Words): Promise<File> {
  const canvas = await paintCard(content);
  const jpeg = (quality: number) =>
    new Promise<Blob>((done, fail) =>
      canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('no picture'))), 'image/jpeg', quality),
    );
  let blob = await jpeg(0.9);
  if (blob.size > 1_000_000) blob = await jpeg(0.8);
  return new File([blob], '2026-on-trial.jpg', { type: 'image/jpeg' });
}
