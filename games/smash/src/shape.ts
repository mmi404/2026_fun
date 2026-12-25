/** The bottle's silhouette: 300 units tall, centred on x = 0, mouth at y = 0, base at y = 300. */
import type { Pt } from './geom';

export const TALL = 300;
export const HALF = 80;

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
  p(21, 0), p(25, 4), p(26, 17), p(21, 19),
  // lip
  p(22, 23), p(24, 26), p(24, 31), p(19, 35),
  // neck and shoulder
  p(19, 62),
  ...curve(p(19, 62), p(21, 98), p(80, 90), p(80, 132), 10),
  // the body, straight enough to letter on
  ...curve(p(80, 132), p(80, 160), p(75, 180), p(75, 205), 5),
  ...curve(p(75, 205), p(75, 228), p(80, 242), p(80, 264), 5),
  p(80, 284),
  ...curve(p(80, 284), p(80, 296), p(74, 300), p(62, 300), 4),
];

export const outline: Pt[] = [...right, ...right.map((q) => p(-q.x, q.y)).reverse()];
