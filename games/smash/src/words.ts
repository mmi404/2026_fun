/**
 * Sign-painter lettering on a canvas, for the player's own words: whole words only, never split into
 * letters, so Bangla joins and emoji stay whole. Two colours turning at one hard line, a keyline,
 * an ink edge and a solid drop shadow, like the painted titles.
 */
import { INK } from './art/palette';

export const LIMIT = 24;

const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : undefined;
/** What a reader would count as characters: a Bangla join or a family emoji is one. */
export const graphemes = (text: string): string[] =>
  segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : Array.from(text);

/** One line, no control or direction marks, at most LIMIT characters, never cutting one in half. */
export function tidy(text: string, limit = LIMIT): string {
  const clean = text
    .normalize('NFC')
    .replace(/[\p{Cc}\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trimStart();
  return graphemes(clean).slice(0, limit).join('');
}

/** Every way of keeping the words in order on at most `most` lines. */
export function splits(words: string[], most: number): string[][] {
  const out: string[][] = [];
  const go = (from: number, lines: string[]) => {
    if (from === words.length) return void out.push(lines);
    if (lines.length === most) return;
    for (let to = from + 1; to <= words.length; to++) go(to, [...lines, words.slice(from, to).join(' ')]);
  };
  go(0, []);
  return out;
}

/** The break into lines that lets the letters be largest. `width` is of a line at size 100. */
export function fit(
  text: string,
  box: { w: number; h: number },
  width: (line: string) => number,
  leading: number,
  most = 3,
): { lines: string[]; size: number } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  let best = { lines: [text.trim()], size: 0 };
  // many short words: join neighbours so the search stays small
  while (words.length > 8) words.splice(0, 2, `${words[0]} ${words[1]}`);
  for (const lines of splits(words, most)) {
    const wide = Math.max(1, ...lines.map(width));
    const size = Math.min((box.w * 100) / wide, box.h / (1 + (lines.length - 1) * leading));
    // a little in favour of fewer lines
    if (size > best.size * 1.04) best = { lines, size };
  }
  return best;
}

export interface Lettered {
  font: string;
  top: string;
  bottom: string;
  keyline?: string;
  ink?: string;
  max?: number;
  lines?: number;
}

const isBangla = (text: string) => /[\u0980-\u09ff]/.test(text);

/** Letters `text` into the box (in the context's own units), centred. */
export function letter(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: { x: number; y: number; w: number; h: number },
  style: Lettered,
): void {
  if (!text.trim()) return;
  const ink = style.ink ?? INK;
  const face = (size: number) => `${size}px ${style.font}`;
  const leading = isBangla(text) ? 1.18 : 1.04;
  ctx.save();
  ctx.font = face(100);
  const inner = { w: box.w * 0.9, h: box.h * (isBangla(text) ? 0.74 : 0.82) };
  const found = fit(text, inner, (line) => ctx.measureText(line).width, leading, style.lines ?? 3);
  const size = Math.min(found.size, style.max ?? found.size);
  const { lines } = found;

  const matrix = ctx.getTransform();
  const scale = Math.hypot(matrix.a, matrix.b) || 1;
  const pad = size * 0.4;
  const layer = () => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((box.w + 2 * pad) * scale);
    canvas.height = Math.ceil((box.h + 2 * pad) * scale);
    const g = canvas.getContext('2d')!;
    g.scale(scale, scale);
    g.translate(pad - box.x, pad - box.y);
    g.font = face(size);
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    return { canvas, g };
  };
  const probe = ctx;
  probe.font = face(size);
  probe.textAlign = 'center';
  probe.textBaseline = 'alphabetic';
  const sizes = lines.map((line) => probe.measureText(line));
  const step = size * leading;
  const block = sizes[0]!.actualBoundingBoxAscent + sizes[lines.length - 1]!.actualBoundingBoxDescent + step * (lines.length - 1);
  const first = box.y + (box.h - block) / 2 + sizes[0]!.actualBoundingBoxAscent;
  const cx = box.x + box.w / 2;

  // the silhouette of everything, emoji too, becomes the ink edge and the shadow
  const shade = layer();
  shade.g.lineWidth = size * 0.17;
  lines.forEach((line, i) => {
    shade.g.strokeText(line, cx, first + i * step);
    shade.g.fillText(line, cx, first + i * step);
  });
  shade.g.globalCompositeOperation = 'source-in';
  shade.g.fillStyle = ink;
  shade.g.fillRect(box.x - pad, box.y - pad, box.w + 2 * pad, box.h + 2 * pad);
  const stamp = (canvas: HTMLCanvasElement, dx: number, dy: number) =>
    ctx.drawImage(canvas, box.x - pad + dx, box.y - pad + dy, canvas.width / scale, canvas.height / scale);
  const depth = size * 0.1;
  for (let k = 4; k >= 0; k--) stamp(shade.canvas, (depth * k) / 4, (depth * k) / 4);

  const paint = layer();
  lines.forEach((line, i) => {
    const y = first + i * step;
    const turn = y - size * (isBangla(line) ? 0.3 : 0.34);
    paint.g.strokeStyle = style.keyline ?? '#fff';
    paint.g.lineWidth = size * 0.08;
    paint.g.strokeText(line, cx, y);
    for (const [color, from, to] of [
      [style.top, y - size * 1.4, turn],
      [style.bottom, turn, y + size * 0.8],
    ] as const) {
      paint.g.save();
      paint.g.beginPath();
      paint.g.rect(box.x - pad, from, box.w + 2 * pad, to - from);
      paint.g.clip();
      paint.g.fillStyle = color;
      paint.g.fillText(line, cx, y);
      paint.g.restore();
    }
  });
  stamp(paint.canvas, 0, 0);
  ctx.restore();
}
