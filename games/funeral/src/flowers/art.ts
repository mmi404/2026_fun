/**
 * Six pressed flowers, engraved in the violet that is kept for visitors: a thin line, a pale wash
 * and a little hatching, flat as if taken out of a book. Drawn in a 60 x 100 box, head at the top.
 */
import { seededRandom } from '../../../../shared/random';
import type { FlowerId } from './list';

export const VIOLET = '#6b4a7d';
const PALE = '#d8cade';
const WASH = '#b39dc0';
const DEEP = '#8d70a0';

const f = (n: number) => +n.toFixed(1);
const path = (d: string, fill = 'none', width = 0.8) =>
  `<path d="${d}" fill="${fill}" stroke="${VIOLET}" stroke-width="${width}"/>`;
const dot = (x: number, y: number, r: number, fill = VIOLET) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"/>`;

/** Where a point lands after turning it about a centre; 0 degrees is straight up. */
function polar(cx: number, cy: number, angle: number, out: number, across = 0): string {
  const a = (angle * Math.PI) / 180;
  return `${f(cx + Math.sin(a) * out + Math.cos(a) * across)} ${f(cy - Math.cos(a) * out + Math.sin(a) * across)}`;
}

/** One petal from the centre outwards: two curves to a tip, and its midrib. */
function petal(cx: number, cy: number, angle: number, length: number, width: number, fill: string, point = 0): string {
  const p = (out: number, across = 0) => polar(cx, cy, angle, out, across);
  const tip = point
    ? `C${p(length * 0.55, width)} ${p(length * 0.85, width * 0.35)} ${p(length)}C${p(length * 0.85, -width * 0.35)} ${p(length * 0.55, -width)} ${p(0)}`
    : `C${p(length * 0.5, width * 0.9)} ${p(length * 1.05, width * 0.9)} ${p(length * 0.96)}C${p(length * 1.05, -width * 0.9)} ${p(length * 0.5, -width * 0.9)} ${p(0)}`;
  return path(`M${p(0)}${tip}z`, fill) + path(`M${p(length * 0.15)}L${p(length * 0.68)}`, 'none', 0.4);
}

/** A leaf with its midrib and side veins. */
function leaf(x: number, y: number, angle: number, length: number, width: number): string {
  const p = (out: number, across = 0) => polar(x, y, angle, out, across);
  let veins = '';
  for (let t = 0.25; t < 0.8; t += 0.17) {
    veins += `M${p(length * t)}L${p(length * (t + 0.15), width * 0.55)}M${p(length * t)}L${p(length * (t + 0.15), -width * 0.55)}`;
  }
  return (
    path(`M${p(0)}C${p(length * 0.25, width)} ${p(length * 0.7, width * 0.8)} ${p(length)}C${p(length * 0.65, -width * 0.8)} ${p(length * 0.3, -width)} ${p(0)}z`, PALE, 0.7) +
    path(`M${p(0)}L${p(length * 0.88)}${veins}`, 'none', 0.4)
  );
}

const stem = (d: string) => path(d, 'none', 1.5);
/** The strip of gummed paper that holds a pressed stem to its page. */
const tape = `<path d="M22 83.500l18-3.500l1.500 6.500l-18 3.500z" fill="#efe6cf" stroke="#a9a9a4" stroke-width=".6"/>`;

const DRAW: Record<FlowerId, () => string> = {
  lily() {
    let out = stem('M32 36C34 56 28 74 31 98') + leaf(31, 80, -34, 34, 6) + leaf(30, 68, 30, 28, 5);
    for (const [angle, length] of [[-118, 20], [118, 20], [180, 14], [-62, 27], [62, 27], [0, 31]] as const) {
      out += petal(30, 34, angle, length, 8.5, PALE, 1);
    }
    for (const angle of [-30, -8, 14, 36]) {
      out += path(`M30 34Q${polar(30, 34, angle, 10, 2)} ${polar(30, 34, angle, 18)}`, 'none', 0.5);
      out += dot(...(polar(30, 34, angle, 19).split(' ').map(Number) as [number, number]), 1.5);
    }
    return out;
  },
  rose() {
    let out = stem('M30 38C27 58 34 76 29 98') + leaf(30, 68, -62, 24, 9) + leaf(31, 58, 58, 23, 8.5) + leaf(31, 82, 48, 18, 7);
    out += path('M31 74l6-3l-5-2M29.500 90l-6-2l5.500-2.500', VIOLET, 0.5);
    for (const angle of [144, 216]) out += leaf(30, 38, angle, 19, 4);
    for (let i = 0; i < 5; i++) out += petal(30, 30, i * 72 + 8, 21, 17, PALE);
    for (let i = 0; i < 5; i++) out += petal(30, 30, i * 72 + 44, 14, 12, WASH);
    out += path('M30 30c3-1 3 3 0 4c-5 1-8-3-6-7c2-5 10-5 12 0c2 6-2 11-8 11c-7 0-11-6-9-12M26 28c2-4 8-4 9 1', 'none', 0.9);
    return out;
  },
  tuberose() {
    let out = stem('M29 14C30 40 33 68 29 98') + leaf(30, 96, -20, 52, 3.5) + leaf(30, 96, 22, 40, 3.5);
    const floret = (x: number, y: number, angle: number, size: number) => {
      let flower = path(`M${f(x)} ${f(y)}L${polar(x, y, angle, size * 0.75)}`, 'none', 1.8);
      const [hx, hy] = polar(x, y, angle, size * 0.75).split(' ').map(Number) as [number, number];
      for (const turn of [-105, -52, 0, 52, 105]) flower += petal(hx, hy, angle + turn, size * 0.6, size * 0.22, PALE, 1);
      return flower + dot(hx, hy, 1.1, DEEP);
    };
    out += floret(31.500, 66, 62, 15) + floret(31, 56, -66, 15) + floret(31, 45, 50, 14) + floret(30, 36, -48, 13) + floret(29.500, 27, 34, 11);
    for (const [x, y, angle, size] of [[29, 22, -26, 9], [29, 16, 20, 8], [29, 14, -4, 9]] as const) out += petal(x, y, angle, size, 3.4, WASH, 1);
    return out;
  },
  marigold() {
    let out = stem('M30 40C32 58 27 76 31 98');
    for (const [y, side] of [[62, -1], [72, 1], [86, -1]] as const) {
      for (const [turn, length] of [[52, 20], [76, 15], [104, 13]] as const) out += leaf(30, y, side * turn, length, 2.6);
    }
    out += path('M23 40q7 12 14 0l-2-4H25z', WASH);
    const rnd = seededRandom(5);
    for (const [count, length, fill] of [[15, 22, PALE], [13, 17, WASH], [10, 12, PALE], [7, 7, DEEP]] as const) {
      for (let i = 0; i < count; i++) out += petal(30, 29, (i * 360) / count + rnd() * 14, length + rnd() * 2.5, length * 0.3, fill);
    }
    return out;
  },
  pansy() {
    let out = stem('M30 34C30 52 40 62 33 98') + leaf(33, 82, -54, 26, 8) + leaf(35, 70, 48, 24, 7.5);
    for (const [angle, length, fill] of [[-34, 23, WASH], [34, 23, WASH], [-102, 21, PALE], [102, 21, PALE], [180, 22, PALE]] as const) {
      out += petal(30, 32, angle, length, length * 0.8, fill);
    }
    for (const angle of [-128, -104, -80, 80, 104, 128, 152, 166, 180, 194, 208]) {
      out += path(`M${polar(30, 32, angle, 2)}L${polar(30, 32, angle, Math.abs(angle) > 140 ? 13 : 11)}`, 'none', 1.1);
    }
    return out + dot(30, 32, 3.4) + dot(30, 33.500, 1.3, PALE);
  },
  forgetmenot() {
    let out = stem('M31 98C30 78 30 66 29 54M29 70C24 56 16 50 15 38M29 62C34 48 44 46 45 30M29 54C28 40 31 28 27 18');
    out += leaf(30, 92, -36, 30, 5) + leaf(30, 84, 40, 26, 4.5);
    const bloom = (x: number, y: number, r: number, turn: number) => {
      let flower = '';
      for (let i = 0; i < 5; i++) flower += petal(x, y, i * 72 + turn, r, r * 0.75, turn % 2 ? PALE : WASH);
      return flower + dot(x, y, r * 0.28, '#f4eedd') + dot(x, y, r * 0.12);
    };
    for (const [x, y, r, turn] of [[27, 17, 8.5, 0], [44, 29, 8.5, 21], [15, 37, 8.5, 40], [32, 36, 7, 11], [42, 47, 6.5, 6], [20, 54, 6, 33]] as const) {
      out += bloom(x, y, r, turn);
    }
    for (const [x, y] of [[37, 14], [18, 24], [52, 20], [10, 46]] as const) out += dot(x, y, 2.6, WASH) + path(`M${x} ${y + 2}q3 4 7 6`, 'none', 0.7);
    return out;
  },
};

const drawn = new Map<FlowerId, string>();

export function flowerSvg(id: FlowerId, taped = false): string {
  let art = drawn.get(id);
  if (!art) drawn.set(id, (art = DRAW[id]()));
  return `<svg viewBox="0 0 60 100" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">${art}${taped ? tape : ''}</svg>`;
}
