/**
 * The share picture, 1080x1920, painted with the page's own drawing code. Before midnight it is the
 * catalogue plate with its stamped number; after, the night sky with the player's shell. It only
 * says what it is given, and it is given nothing that did not happen. Loaded when asked for.
 */
import { inkColor } from '../colour';
import { PAPER, INDIGO, VERMILION } from '../palette';
import { paperSheet } from '../paper';
import { drawPlate } from '../plate';
import { makeCanvas } from '../print';
import { design } from '../shells/designs';
import { drawBank } from '../show/view';
import { reflect } from '../sky';
import { sprite, WHOLE } from '../sprites';
import { SHELLS, type ShellId } from '../server/rules';
import type { Lang } from '../../../../shared/i18n';

export const WIDTH = 1080;
export const HEIGHT = 1920;
const GOLD = '#F0CF7A';

interface Common {
  lang: Lang;
  shell: ShellId;
  invite: string;
  address: string;
  /** "Rehearsal / মহড়া", pressed across the picture, or nothing. */
  mark: string;
}

export interface PlateCard extends Common {
  kind: 'plate';
  heading: string;
  /** "No. 2,481", or nothing for a shell that has no number. */
  stamp: string;
  message: string;
  name: string;
  opens: string;
  date: string;
}

export interface SkyCard extends Common {
  kind: 'sky';
  title: string;
  /** The true count for this midnight, or nothing if it is not known. */
  total: string;
  who: string;
  message: string;
  /** Shells that really were ordered for this midnight, as positions in SHELLS. */
  others: number[];
  travel: number;
}

export type Card = PlateCard | SkyCard;

const family = (lang: Lang) =>
  lang === 'bn' ? '"Noto Serif Bengali", "Shippori Mincho", serif' : '"Shippori Mincho", "Noto Serif Bengali", serif';

/** Words, broken on spaces into lines that fit; returns how far down the last one reached. */
function write(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  size: number,
  { lang, weight = 500, colour = INDIGO, width = 860, italic = false, x = WIDTH / 2 }: {
    lang: Lang; weight?: number; colour?: string; width?: number; italic?: boolean; x?: number;
  },
): number {
  // Bangla is never slanted
  ctx.font = `${italic && lang === 'en' ? 'italic ' : ''}${weight} ${size}px ${family(lang)}`;
  ctx.fillStyle = colour;
  const wrap = (limit: number) => {
    const lines: string[] = [];
    for (const word of text.split(' ')) {
      const joined = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && ctx.measureText(joined).width <= limit) lines[lines.length - 1] = joined;
      else lines.push(word);
    }
    return lines;
  };
  // lines of like length, so no word is left alone at the end
  let lines = wrap(width);
  for (let limit = width - 40; lines.length > 1 && wrap(limit).length === lines.length; limit -= 40) lines = wrap(limit);
  const lead = Math.round(size * (lang === 'bn' ? 1.5 : 1.35));
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lead));
  return y + (lines.length - 1) * lead;
}

function rule(ctx: CanvasRenderingContext2D, y: number, colour: string, from = 56, to = WIDTH - 56, alpha = 0.7): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.fillRect(from, y, to - from, 3);
  ctx.fillRect(from, y + 8, to - from, 1);
  ctx.restore();
}

function sheet(ctx: CanvasRenderingContext2D, night: boolean): void {
  ctx.fillStyle = night ? INDIGO : PAPER;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.save();
  ctx.scale(2.4, 2.4);
  ctx.fillStyle = ctx.createPattern(paperSheet(night), 'repeat')!;
  ctx.fillRect(0, 0, WIDTH / 2.4, HEIGHT / 2.4);
  ctx.restore();
}

function stamped(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, lang: Lang, angle: number, fill = ''): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.font = `700 ${size}px ${family(lang)}`;
  const half = ctx.measureText(text).width / 2 + size * 0.35;
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(-half, -size * 0.85, half * 2, size * 1.7);
  }
  ctx.strokeStyle = ctx.fillStyle = VERMILION;
  ctx.lineWidth = 5;
  ctx.strokeRect(-half, -size * 0.85, half * 2, size * 1.7);
  ctx.fillText(text, 0, size * 0.06);
  ctx.restore();
}

function paintPlate(ctx: CanvasRenderingContext2D, card: PlateCard): void {
  const { lang } = card;
  sheet(ctx, false);
  // the plate's double rule
  ctx.strokeStyle = INDIGO;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 4;
  ctx.strokeRect(52, 170, WIDTH - 104, 1590);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 160, WIDTH - 84, 1610);
  ctx.globalAlpha = 1;

  ctx.textAlign = 'left';
  write(ctx, card.heading, 252, lang === 'bn' ? 46 : 42, { lang, x: 88, width: 600 });
  ctx.textAlign = 'center';
  if (card.stamp) {
    ctx.font = `700 58px ${family(lang)}`;
    const half = ctx.measureText(card.stamp).width / 2 + 20;
    stamped(ctx, card.stamp, WIDTH - 90 - half, 254, 58, lang, -2.5);
  }
  rule(ctx, 328, INDIGO);

  const picture = makeCanvas(924, 900);
  drawPlate(picture, design(card.shell), { dpr: 3, night: false, inkColor: (ink) => inkColor(ink, 1) });
  ctx.drawImage(picture, 78, 352);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.strokeRect(78, 352, 924, 900);
  ctx.globalAlpha = 1;
  rule(ctx, 1266, INDIGO);

  let y = write(ctx, card.message, 1342, 70, { lang, weight: 700, width: 900 });
  // a message on two lines leaves less room below it
  const tight = y > 1342 ? 0.78 : 1;
  y = write(ctx, card.name, y + 86 * tight, 44, { lang });
  write(ctx, card.opens, y + 72 * tight, 52, { lang, weight: 700, colour: VERMILION, width: 940 });
  write(ctx, card.date, y + 138 * tight, 38, { lang });

  rule(ctx, 1622, INDIGO);
  write(ctx, card.invite, card.address ? 1674 : 1696, 50, { lang, weight: 700 });
  write(ctx, card.address, 1732, 32, { lang: 'en' });
  if (card.mark) stamped(ctx, card.mark, WIDTH / 2, 800, 80, lang, -12, 'rgba(234,223,198,0.9)');
}

/** Where the others of this midnight hang, about the player's own. */
const SPOTS: [x: number, y: number, r: number][] = [
  [190, 540, 130], [900, 590, 110], [150, 1010, 105], [925, 1040, 135], [330, 1190, 80],
  [770, 1210, 75], [540, 500, 80], [955, 820, 70], [105, 780, 65], [640, 1140, 60],
];

function paintSky(ctx: CanvasRenderingContext2D, card: SkyCard): void {
  const { lang } = card;
  sheet(ctx, true);
  const ground = 1340;
  const bank = makeCanvas(WIDTH, HEIGHT);
  drawBank(bank.getContext('2d')!, { cx: WIDTH / 2, cy: ground / 2, r: 0, ground, unit: 3.2 });
  ctx.drawImage(bank, 0, 0);

  const hang = (shell: number, x: number, y: number, r: number, alpha: number) => {
    const image = sprite(SHELLS[shell]!, WHOLE, r, card.travel, Math.max(1, r / 55));
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, Math.round(x - image.width / 2), Math.round(y - image.height / 2));
    // faint, for the words are printed over the water
    reflect(ctx, image, x, y, image.width, ground, alpha * 0.4);
    ctx.globalAlpha = 1;
  };
  card.others.slice(0, SPOTS.length).forEach((shell, i) => hang(shell, ...SPOTS[i]!, 0.85));
  hang(SHELLS.indexOf(card.shell), WIDTH / 2, 850, 330, 1);

  write(ctx, card.title, 270, 84, { lang, weight: 700, colour: PAPER });
  write(ctx, card.total, 366, 46, { lang, colour: GOLD });
  write(ctx, card.who, 1446, 42, { lang, colour: PAPER });
  write(ctx, card.message, 1532, 62, { lang, weight: 700, colour: PAPER, italic: true, width: 920 });
  rule(ctx, 1622, PAPER, 200, WIDTH - 200, 0.6);
  write(ctx, card.invite, card.address ? 1678 : 1702, 48, { lang, colour: PAPER });
  write(ctx, card.address, 1732, 30, { lang: 'en', colour: PAPER });
  if (card.mark) stamped(ctx, card.mark, WIDTH / 2, 1250, 62, lang, -8, INDIGO);
}

export async function paintCard(card: Card): Promise<HTMLCanvasElement> {
  // every face asked for with the very words it will draw, so the right files are fetched
  const words = Object.values(card).filter((v) => typeof v === 'string').join(' ');
  await Promise.all(
    ['500 40px "Shippori Mincho"', '700 40px "Shippori Mincho"', '500 40px "Noto Serif Bengali"', '700 40px "Noto Serif Bengali"']
      .map((font) => document.fonts.load(font, words).catch(() => [])),
  );
  const canvas = makeCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (card.kind === 'plate') paintPlate(ctx, card);
  else paintSky(ctx, card);
  return canvas;
}

export async function makeCard(card: Card): Promise<File> {
  const canvas = await paintCard(card);
  const jpeg = (quality: number) =>
    new Promise<Blob>((done, fail) =>
      canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('no picture'))), 'image/jpeg', quality),
    );
  let blob = await jpeg(0.9);
  if (blob.size > 900_000) blob = await jpeg(0.78);
  return new File([blob], 'firework-2027.jpg', { type: 'image/jpeg' });
}
