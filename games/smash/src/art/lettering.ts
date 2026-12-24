/**
 * Film-poster lettering: each word is one <text>, so Bangla joins stay whole, filled with a
 * gradient that turns colour at one hard line, over a keyline, an ink edge and a solid drop shadow.
 */
import { INK } from './palette';

export interface Word {
  text: string;
  size: number;
  top: string;
  bottom: string;
}

export interface Style {
  font: string;
  /** colour of the thin line between fill and ink */
  keyline: string;
  shadow: string;
  /** where the colour turns, in em above the baseline */
  split: number;
  /** small lettering on a pale plate: no keyline or ink edge, only the shadow */
  plain?: boolean;
}

let serial = 0;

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
  const set = serial++;
  let defs = '';
  let body = '';
  let bottom = 0;
  let top0 = 0;
  let half = 0;
  words.forEach((word, i) => {
    const id = `tone-${set}-${i}`;
    const { size } = word;
    const ink = measure(word.text, size, style.font);
    const y = i === 0 ? 0 : bottom + ink.up + size * 0.14;
    if (i === 0) top0 = -ink.up;
    bottom = y + ink.down;
    half = Math.max(half, ink.half);
    const top = y - size * 1.2;
    const height = size * 1.7;
    const at = ((y - size * style.split - top) / height).toFixed(4);
    defs +=
      `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${top + height}">` +
      `<stop offset="0" stop-color="${word.top}"/><stop offset="${at}" stop-color="${word.top}"/>` +
      `<stop offset="${at}" stop-color="${word.bottom}"/><stop offset="1" stop-color="${word.bottom}"/></linearGradient>`;
    const layer = (attrs: string, dx: number, dy: number) =>
      `<text x="${dx}" y="${y + dy}" ${attrs} font-size="${size}" text-anchor="middle" font-family="${style.font}">${word.text}</text>`;
    const edge = (color: string, width: number) =>
      `fill="${color}" stroke="${color}" stroke-width="${(size * width).toFixed(1)}" stroke-linejoin="round"`;
    const depth = size * 0.085;
    const thick = style.plain ? 0.02 : 0.16;
    for (let k = 4; k >= 1; k--) body += layer(edge(style.shadow, thick), (depth * k) / 4, (depth * k) / 4);
    if (!style.plain) body += layer(edge(INK, 0.15), 0, 0) + layer(edge(style.keyline, 0.07), 0, 0);
    body += layer(`fill="url(#${id})"`, 0, 0);
  });
  svg.innerHTML = `<defs>${defs}</defs><g transform="rotate(${tilt})">${body}</g>`;
  const size = words[0]!.size;
  const lean = Math.abs(Math.sin((tilt * Math.PI) / 180)) * half;
  const pad = size * (style.plain ? 0.04 : 0.1);
  const x = -half - pad;
  const y = top0 - pad - lean;
  svg.setAttribute('viewBox', `${x} ${y} ${2 * (half + pad) + size * 0.06} ${bottom - top0 + 2 * pad + 2 * lean + size * 0.08}`);
}
