/** The bottle's silhouette: 300 units tall, centred on x = 0, mouth at y = 0, base at y = 300. */
import type { Pt } from './geom';

export const TALL = 300;
export const HALF = 55;

function curve(from: Pt, c1: Pt, c2: Pt, to: Pt, steps: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push({
      x: u * u * u * from.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * to.x,
      y: u * u * u * from.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * to.y,
    });
  }
  return out;
}

const p = (x: number, y: number): Pt => ({ x, y });

/** Right-hand side from the cap down to the middle of the base. */
const right: Pt[] = [
  // crown cap
  p(17, 0), p(21, 4), p(22, 17), p(17, 19),
  // lip
  p(18, 23), p(20, 26), p(20, 31), p(15, 35),
  // neck and shoulder
  p(15, 80),
  ...curve(p(15, 80), p(17, 116), p(55, 112), p(55, 152), 10),
  // the waisted body
  ...curve(p(55, 152), p(55, 176), p(48, 184), p(48, 200), 5),
  ...curve(p(48, 200), p(48, 218), p(55, 226), p(55, 250), 5),
  p(55, 284),
  ...curve(p(55, 284), p(55, 296), p(50, 300), p(40, 300), 4),
];

export const outline: Pt[] = [...right, ...right.map((q) => p(-q.x, q.y)).reverse()];
