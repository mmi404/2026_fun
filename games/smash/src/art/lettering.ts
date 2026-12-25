/**
 * Film-poster lettering: each word is one <text>, so Bangla joins stay whole, in one solid colour
 * over an ink edge and a solid drop shadow.
 */
import { INK } from './palette';

export interface Word {
  text: string;
  size: number;
  color: string;
}

export interface Style {
  font: string;
  /** small lettering on a pale plate: the colour alone */
  plain?: boolean;
}

/** Where the ink of a word really is, above and below its baseline. Fonts pad their boxes very unevenly. */
function measure(text: string, size: number, font: string) {
  const ctx = document.createElement('canvas').getContext('2d')!;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = 'center';
  const m = ctx.measureText(text);
  return { up: m.actualBoundingBoxAscent, down: m.actualBoundingBoxDescent, half: Math.max(m.actualBoundingBoxLeft, m.actualBoundingBoxRight) };
}

/** One word under another, centred, the drawing cropped to the ink. */
export function lettering(svg: SVGSVGElement, words: Word[], style: Style, tilt = 0): void {
  let body = '';
  let bottom = 0;
  let top0 = 0;
  let half = 0;
  words.forEach((word, i) => {
    const { size } = word;
    const ink = measure(word.text, size, style.font);
    const y = i === 0 ? 0 : bottom + ink.up + size * 0.14;
    if (i === 0) top0 = -ink.up;
    bottom = y + ink.down;
    half = Math.max(half, ink.half);
    const layer = (attrs: string, dx: number, dy: number) =>
      `<text x="${dx}" y="${y + dy}" ${attrs} font-size="${size}" text-anchor="middle" font-family="${style.font}">${word.text}</text>`;
    if (!style.plain) {
      const depth = size * 0.085;
      const edge = `fill="${INK}" stroke="${INK}" stroke-width="${(size * 0.16).toFixed(1)}" stroke-linejoin="round"`;
      for (let k = 4; k >= 0; k--) body += layer(edge, (depth * k) / 4, (depth * k) / 4);
    }
    body += layer(`fill="${word.color}"`, 0, 0);
  });
  svg.innerHTML = `<g transform="rotate(${tilt})">${body}</g>`;
  const size = words[0]!.size;
  const lean = Math.abs(Math.sin((tilt * Math.PI) / 180)) * half;
  const pad = size * (style.plain ? 0.04 : 0.1);
  const x = -half - pad;
  const y = top0 - pad - lean;
  svg.setAttribute('viewBox', `${x} ${y} ${2 * (half + pad) + size * 0.06} ${bottom - top0 + 2 * pad + 2 * lean + size * 0.08}`);
}
