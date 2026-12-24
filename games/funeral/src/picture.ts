/**
 * The share picture, 1080x1920: the card itself on the cloth, struck again on a canvas. The emboss
 * is rebuilt from the same shapes with the same light; canvas shadows stand in for the SVG blur,
 * because ctx.filter and SVG filters cannot be relied on in every browser. Loaded after a card.
 */
import type { Lang } from '../../../shared/i18n';
import { seededRandom } from '../../../shared/random';
import { embossGroups, FACE, INCISED, LIGHT, SHADOW } from './emboss';

export interface PictureText {
  lang: Lang;
  opening: string;
  name: string;
  bornLabel: string;
  born: string;
  diedLabel: string;
  died: string;
  causeLabel: string;
  cause: string;
  epitaph: string;
  survivedLabel: string;
  survived: string;
  /** printed under the card only when the site has an address */
  address: string;
}

export const WIDTH = 1080;
export const HEIGHT = 1920;
const BLACK = '#111010';
const CREAM = '#f4eedd';
const SILVER = '#a9a9a4';
const FADED = '#5a544b';
const CARD = { x: 80, y: 196, w: 920, h: 1528 };
const EDGE = 86;
const PAPER = { x: CARD.x + EDGE, y: CARD.y + EDGE, w: CARD.w - EDGE * 2, h: CARD.h - EDGE * 2 };
const RULES = { x: PAPER.x + 26, y: PAPER.y + 26, w: PAPER.w - 52, h: PAPER.h - 52 };
const COLUMN = RULES.w - 52;

function canvasOf(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  return [canvas, ctx];
}

/** A tile of speckle, the same every time. */
function grain(colour: [number, number, number], strength: number, seed: number): HTMLCanvasElement {
  const [canvas, ctx] = canvasOf(256, 256);
  const image = ctx.createImageData(256, 256);
  const rnd = seededRandom(seed);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data.set([...colour, Math.floor(rnd() ** 2 * strength)], i);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function fill(ctx: CanvasRenderingContext2D, style: string | CanvasGradient | CanvasPattern, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = style;
  ctx.fillRect(x, y, w, h);
}

function cloth(ctx: CanvasRenderingContext2D): void {
  fill(ctx, '#34302c', 0, 0, WIDTH, HEIGHT);
  for (let y = 0; y < HEIGHT; y += 6) fill(ctx, '#ffffff09', 0, y, WIDTH, 2);
  for (let x = 0; x < WIDTH; x += 6) fill(ctx, '#00000030', x, 0, 2, HEIGHT);
  fill(ctx, ctx.createPattern(grain([0, 0, 0], 170, 8), 'repeat')!, 0, 0, WIDTH, HEIGHT);
  const light = ctx.createRadialGradient(WIDTH * 0.2, 0, 0, WIDTH * 0.2, 0, HEIGHT);
  light.addColorStop(0, '#ffffff17');
  light.addColorStop(0.55, '#00000000');
  light.addColorStop(1, '#00000066');
  fill(ctx, light, 0, 0, WIDTH, HEIGHT);
}

function card(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  for (const [blur, x, y, colour] of [[70, 22, 46, '#000000a0'], [18, 8, 18, '#000000b0']] as const) {
    ctx.shadowColor = colour;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = x;
    ctx.shadowOffsetY = y;
    fill(ctx, BLACK, CARD.x, CARD.y, CARD.w, CARD.h);
  }
  ctx.restore();
  fill(ctx, '#ffffff1c', CARD.x, CARD.y, CARD.w, 2);

  const { x, y, w, h } = PAPER;
  fill(ctx, CREAM, x, y, w, h);
  const light = ctx.createLinearGradient(x, y, x + w, y + h);
  light.addColorStop(0, '#fffaf070');
  light.addColorStop(0.45, '#fffaf000');
  light.addColorStop(1, '#7a664024');
  fill(ctx, light, x, y, w, h);
  fill(ctx, ctx.createPattern(grain([108, 87, 51], 60, 5), 'repeat')!, x, y, w, h);
  // the sheet sits a little below the black edge
  fill(ctx, '#00000055', x, y, w, 2);
  fill(ctx, '#00000033', x, y, 2, h);

  ctx.strokeStyle = SILVER;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(RULES.x, RULES.y, RULES.w, RULES.h);
  ctx.strokeRect(RULES.x - 8, RULES.y - 8, RULES.w + 16, RULES.h + 16);
}

/** One group of shapes, flat, at the size of the picture. */
function flat(shapes: string, w: number, h: number, scale: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const [canvas, ctx] = canvasOf(w, h);
  ctx.scale(scale, scale);
  ctx.translate(0, -8);
  ctx.lineCap = ctx.lineJoin = 'round';
  const parsed = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${shapes}</svg>`, 'image/svg+xml');
  for (const node of parsed.documentElement.children) {
    let path = new Path2D(node.getAttribute('d') ?? '');
    if (node.tagName === 'circle') {
      path = new Path2D();
      path.arc(Number(node.getAttribute('cx')), Number(node.getAttribute('cy')), Number(node.getAttribute('r')), 0, Math.PI * 2);
    }
    ctx.lineWidth = Number(node.getAttribute('stroke-width') ?? 1);
    if (node.getAttribute('fill') !== 'none') ctx.fill(path);
    ctx.stroke(path);
  }
  return [canvas, ctx];
}

/** Shadow, light, face: the same three strikes as the page, fitted into the box given. */
export function emboss(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const scale = Math.min(w / 300, h / 174);
  const [lw, lh] = [Math.ceil(300 * scale), Math.ceil(174 * scale)];
  const left = Math.round(x + (w - lw) / 2);
  const top = Math.round(y + (h - lh) / 2);
  const FAR = 4000;
  const cast = (layer: HTMLCanvasElement, dx: number, dy: number, colour: string, blur: number) => {
    // only the shadow lands on the card: the shape itself is drawn far off it
    ctx.save();
    ctx.shadowColor = colour;
    ctx.shadowBlur = blur * scale;
    ctx.shadowOffsetX = FAR + dx * scale;
    ctx.shadowOffsetY = dy * scale;
    ctx.drawImage(layer, left - FAR, top);
    ctx.restore();
  };
  for (const { shapes, cut } of embossGroups()) {
    const [layer, paint] = flat(shapes, lw, lh, scale);
    const d = cut ? -1 : 1;
    if (!cut) cast(layer, 3, 3.6, '#7f6f5270', 3.2);
    cast(layer, 1.6 * d, 1.9 * d, SHADOW, 1.1);
    cast(layer, -1.4 * d, -1.5 * d, LIGHT, 0.25);
    paint.setTransform(1, 0, 0, 1, 0, 0);
    paint.globalCompositeOperation = 'source-in';
    let face: string | CanvasGradient = INCISED;
    if (!cut) {
      face = paint.createLinearGradient(40 * scale, 12 * scale, 260 * scale, 172 * scale);
      face.addColorStop(0, FACE[0]);
      face.addColorStop(1, FACE[1]);
    }
    fill(paint, face, 0, 0, lw, lh);
    ctx.drawImage(layer, left, top);
  }
}

interface Line {
  text: string;
  font: string;
  colour: string;
  height: number;
  spacing: number;
  /** space above */
  gap: number;
  /** two columns side by side, or a silver rule */
  pair?: string;
  rule?: boolean;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const joined = line ? `${line} ${word}` : word;
    if (ctx.measureText(joined).width <= width) line = joined;
    else {
      if (line) lines.push(line);
      line = word;
      // a single word wider than the card is broken between clusters
      while (ctx.measureText(line).width > width) {
        const parts = [...new Intl.Segmenter().segment(line)].map((s) => s.segment);
        let n = parts.length - 1;
        while (n > 1 && ctx.measureText(parts.slice(0, n).join('')).width > width) n--;
        lines.push(parts.slice(0, n).join(''));
        line = parts.slice(n).join('');
      }
    }
  }
  return line ? [...lines, line] : lines;
}

/** Lines of similar length, so no word is left on its own. */
function balanced(ctx: CanvasRenderingContext2D, text: string): string[] {
  let best = wrap(ctx, text, COLUMN);
  for (let width = COLUMN - 24; best.length > 1 && width > COLUMN * 0.55; width -= 24) {
    const next = wrap(ctx, text, width);
    if (next.length > best.length) break;
    best = next;
  }
  return best;
}

function setFace(ctx: CanvasRenderingContext2D, line: Pick<Line, 'font' | 'spacing'>): void {
  ctx.font = line.font;
  // where unsupported the tracking is simply not drawn
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${line.spacing}px`;
}

function lettering(ctx: CanvasRenderingContext2D, t: PictureText, s: number): Line[] {
  const bn = t.lang === 'bn';
  const latin = "'Old Standard TT', 'Tiro Bangla', serif";
  const read = bn ? "'Tiro Bangla', 'Old Standard TT', serif" : latin;
  const out: Line[] = [];
  const block = (text: string, size: number, family: string, lead: number, gap: number, more: Partial<Line> = {}, style = '') => {
    const line = { text, font: `${style} 400 ${size * s}px ${family}`, colour: BLACK, height: size * s * lead, spacing: 0, gap: 0, ...more };
    setFace(ctx, line);
    balanced(ctx, text).forEach((part, i) => out.push({ ...line, text: part, gap: i ? 0 : gap * s }));
  };
  const label = (text: string, gap: number) =>
    block(bn ? text : text.toUpperCase(), bn ? 30 : 27, read, bn ? 1.45 : 1.6, gap, { colour: FADED, spacing: bn ? 0 : 4 * s });
  const rule = (gap: number) => out.push({ text: '', font: '', colour: SILVER, height: 2.5, spacing: 0, gap: gap * s, rule: true });

  block(t.opening, bn ? 54 : 58, bn ? read : `'Pirata One', serif`, bn ? 1.5 : 1.16, 8);
  const length = [...t.name].length;
  const size = length > 48 ? 46 : length > 24 ? 56 : 70;
  block(bn ? t.name : t.name.toUpperCase(), size, read, bn ? 1.42 : 1.18, 18, { spacing: bn ? 0 : 4 * s });
  rule(20);
  const pair = (left: string, right: string, size: number, lead: number, colour: string, spacing: number, gap: number) =>
    out.push({ text: left, pair: right, font: ` 400 ${size * s}px ${read}`, colour, height: size * s * lead, spacing, gap: gap * s });
  if (bn) pair(t.bornLabel, t.diedLabel, 30, 1.45, FADED, 0, 10);
  else pair(t.bornLabel.toUpperCase(), t.diedLabel.toUpperCase(), 27, 1.5, FADED, 4 * s, 14);
  pair(t.born, t.died, 36, bn ? 1.5 : 1.35, BLACK, 0, 0);
  rule(14);
  label(t.causeLabel, bn ? 10 : 18);
  block(t.cause, 37, read, bn ? 1.48 : 1.34, 0);
  block(t.epitaph, bn ? 41 : 45, read, bn ? 1.52 : 1.3, bn ? 14 : 22, {}, bn ? '' : 'italic');
  label(t.survivedLabel, bn ? 12 : 20);
  block(t.survived, 37, read, bn ? 1.48 : 1.34, 0);
  return out;
}

export async function paintPicture(t: PictureText): Promise<HTMLCanvasElement> {
  const words = Object.values(t).join(' ');
  const everything = words + words.toUpperCase();
  await Promise.all(
    ['400 40px "Pirata One"', '400 40px "Old Standard TT"', 'italic 400 40px "Old Standard TT"', '400 40px "Tiro Bangla"'].map((font) =>
      document.fonts.load(font, everything),
    ),
  );
  const [canvas, ctx] = canvasOf(WIDTH, HEIGHT);
  cloth(ctx);
  card(ctx);

  const room = RULES.h - 72;
  let s = 1;
  let lines = lettering(ctx, t, s);
  const tall = () => lines.reduce((sum, l) => sum + l.gap + l.height, 0);
  while (s > 0.72 && room - tall() < 300) lines = lettering(ctx, t, (s -= 0.04));

  const spare = room - tall();
  const vignette = Math.min(spare - 24, 450);
  let y = RULES.y + 36 + Math.max(0, spare - 24 - vignette) / 2;
  emboss(ctx, RULES.x + 16, y, RULES.w - 32, vignette);
  y += vignette + 24 + Math.max(0, spare - 24 - vignette) / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const centre = WIDTH / 2;
  for (const line of lines) {
    y += line.gap;
    if (line.rule) fill(ctx, SILVER, centre - COLUMN / 2, y, COLUMN, line.height);
    else {
      setFace(ctx, line);
      ctx.fillStyle = line.colour;
      const at = line.pair === undefined ? [[line.text, centre]] : [[line.text, centre - COLUMN / 4], [line.pair, centre + COLUMN / 4]];
      for (const [text, x] of at as [string, number][]) ctx.fillText(text, x + line.spacing / 2, y + line.height / 2);
    }
    y += line.height;
  }

  if (t.address) {
    setFace(ctx, { font: "400 34px 'Old Standard TT', serif", spacing: 3 });
    ctx.fillStyle = CREAM;
    ctx.fillText(t.address, centre, CARD.y + CARD.h + 90);
  }
  return canvas;
}

export async function makePicture(t: PictureText): Promise<File> {
  const canvas = await paintPicture(t);
  const blob = await new Promise<Blob>((done, fail) =>
    canvas.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/jpeg', 0.9),
  );
  return new File([blob], 'mourning-card.jpg', { type: 'image/jpeg' });
}
