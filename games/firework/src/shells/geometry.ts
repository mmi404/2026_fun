/**
 * Every shell drawing is a list of flat polygons in "shell units": the burst point is (0,0),
 * the radius of a full burst is about 1, and y points down. The edges are nicked a little, as if
 * cut with a knife.
 */
import type { Ink } from '../palette';

export type Point = [number, number];

export interface Mark {
  ink: Ink;
  /** 0 opens first. */
  layer: 0 | 1 | 2;
  pts: Point[];
  /** A carved line: removes ink so the paper shows through. */
  cut?: boolean;
}

export type Rand = () => number;

export const polar = (a: number, r: number): Point => [Math.cos(a) * r, Math.sin(a) * r];

/** Roughen an outline by a hair. */
export function nick(pts: Point[], rand: Rand, amount = 0.005): Point[] {
  return pts.map(([x, y]) => [x + (rand() - 0.5) * amount * 2, y + (rand() - 0.5) * amount * 2]);
}

export function dot(x: number, y: number, r: number, n = 18): Point[] {
  return Array.from({ length: n }, (_, i) => {
    const [dx, dy] = polar((i / n) * Math.PI * 2, r);
    return [x + dx, y + dy] as Point;
  });
}

/** A tapered ribbon along a quadratic curve, w0 wide at the start and w1 at the end. */
export function ribbon(p0: Point, c: Point, p1: Point, w0: number, w1: number, n = 14): Point[] {
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0];
    const y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1];
    let tx = u * (c[0] - p0[0]) + t * (p1[0] - c[0]);
    let ty = u * (c[1] - p0[1]) + t * (p1[1] - c[1]);
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    const w = (w0 + (w1 - w0) * t) / 2;
    left.push([x - ty * w, y + tx * w]);
    right.push([x + ty * w, y - tx * w]);
  }
  return left.concat(right.reverse());
}

/**
 * A petal or drop pointing along angle a from (x,y): narrow at the start, widest near the far end,
 * rounded there.
 */
export function drop(x: number, y: number, a: number, length: number, width: number, n = 10): Point[] {
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const side: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    // half width: grows as t, then closes in a rounded end
    const half = (width / 2) * Math.pow(t, 0.75) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 6))) * 1.25;
    side.push([t * length, half]);
  }
  const outline = side.concat(side.slice(1, -1).reverse().map(([u, v]) => [u, -v] as Point));
  return outline.map(([u, v]) => [x + u * cos - v * sin, y + u * sin + v * cos]);
}

/** Pointed at both ends, like a leaf or a spindle. */
export function leaf(x: number, y: number, a: number, length: number, width: number, n = 8): Point[] {
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const side: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    side.push([(t - 0.5) * length, (width / 2) * Math.pow(Math.sin(Math.PI * t), 0.85)]);
  }
  const outline = side.concat(side.slice(1, -1).reverse().map(([u, v]) => [u, -v] as Point));
  return outline.map(([u, v]) => [x + u * cos - v * sin, y + u * sin + v * cos]);
}
