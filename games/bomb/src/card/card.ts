/**
 * The picture a player sends: a 1080 x 1920 label drawn on a canvas, from the page's own tiger and
 * the page's own fonts. Loaded only when there is a moment to draw.
 */
import type { Lang } from '../../../../shared/i18n';
import { siteAddress } from '../../../../shared/site';
import type { Label } from '../brand';
import { boomArt } from '../label/boom';
import { medallion } from '../label/mascot';
import { brandName } from '../label/masthead';
import { digits, span, strings, type Key } from '../strings';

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

/** The page's SVG art as a picture: the inks written out, since it stands alone. */
function picture(svg: string, width: number, height: number): Promise<HTMLImageElement> {
  const own = svg
    .replace(/var\(--(yellow|red|black|paper)\)/g, (_, ink: keyof typeof INK) => INK[ink])
    .replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" `);
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(own)}`;
  return image.decode().then(() => image);
}

/** A plain flat box, centred on x. */
function box(ctx: Ctx, x: number, y: number, w: number, h: number, ink: string): void {
  ctx.fillStyle = ink;
  ctx.fillRect(x - w / 2, y, w, h);
}

interface Lettering {
  size: number;
  face?: string;
  ink: string;
  room?: number;
}

/** One centred line, set smaller if it would not fit. */
function words(ctx: Ctx, text: string, x: number, y: number, { size, face = BIG, ink, room = 860 }: Lettering): void {
  // Bowlby has no Bangla: those words take Anek's heavy weight, never its thin one
  if (/[\u0980-\u09ff]/.test(text)) face = READ;
  const weight = face === BIG ? 400 : 800;
  const set = (px: number) => (ctx.font = `${weight} ${px}px ${face}`);
  set(size);
  const wide = ctx.measureText(text).width;
  if (wide > room) set(Math.floor((size * room) / wide));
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
  const all = [...headline, brand, hands, handsWord, ...(time ?? []), line, t('cardGame'), t('cardFoot'), address].join(' ');
  const [art] = await Promise.all([
    boom ? picture(boomArt(label.seed), 940, 940) : picture(medallion(label, 'happy'), 780, 744),
    ...[`400 60px "Bowlby One"`, `800 60px "Anek Bangla"`].map((font) => document.fonts.load(font, all)),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = boom ? INK.red : INK.yellow;
  ctx.fillRect(0, 0, W, H);
  // what this is, before anything else: a game
  box(ctx, W / 2, 0, W, 130, INK.black);
  words(ctx, t('cardGame'), W / 2, 69, { size: 48, ink: INK.yellow, room: 900 });

  const tall = lang === 'bn';
  const main = { ink: boom ? INK.yellow : INK.red, room: 960, face: tall ? READ : BIG };
  const at = tall ? [272, 442] : [262, 416];
  // a first line as short as "I" goes with the second
  if (headline[0]!.length < 3) words(ctx, headline.join(' '), W / 2, 340, { ...main, size: 150 });
  else headline.forEach((text, i) => words(ctx, text, W / 2, at[i]!, { ...main, size: tall ? 160 : 150 }));
  if (boom) ctx.drawImage(art, (W - 940) / 2, 500, 940, 940);
  else ctx.drawImage(art, (W - 860) / 2, 560, 860, 820);

  words(ctx, tall ? brand : brand.toUpperCase(), W / 2, 1462, { size: 58, face: tall ? READ : BIG, ink: boom ? INK.paper : INK.black, room: 940 });

  // what happened
  box(ctx, W / 2, 1514, 900, 262, INK.paper);
  const columns: [string, string][] = [[hands, handsWord], ...(time ? [[time[0], time[1]] as [string, string]] : [])];
  columns.forEach(([value, caption], i) => {
    const x = columns.length === 1 ? W / 2 : W / 2 + (i ? 200 : -200);
    words(ctx, value, x, 1574, { size: 72, face: tall ? READ : BIG, ink: INK.black, room: 360 });
    words(ctx, caption, x, 1638, { size: 34, face: READ, ink: INK.red, room: 360 });
  });
  ctx.fillStyle = INK.black;
  ctx.font = `800 40px ${READ}`;
  let lines = wrap(ctx, line, 750);
  if (lines.length > 1) {
    // two even lines, a little smaller, clear of the numbers above
    ctx.font = `800 34px ${READ}`;
    lines = wrap(ctx, line, Math.max(440, ctx.measureText(line).width * 0.6));
  }
  lines.forEach((text, i) => {
    ctx.fillStyle = INK.black;
    ctx.fillText(text, W / 2, 1716 + (i - (lines.length - 1) / 2) * 40);
  });

  const foot = boom ? INK.yellow : INK.black;
  words(ctx, t('cardFoot'), W / 2, address ? 1818 : 1846, { size: 32, face: READ, ink: foot, room: 820 });
  if (address) words(ctx, address, W / 2, 1868, { size: 34, face: READ, ink: foot, room: 820 });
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
