/**
 * Hand-drawn SVG strokes. Shapes are placed by hand in scene.ts; this file only
 * adds the wobble, using a fixed seed so the sketch is the same on every visit.
 */
export type Pt = readonly [number, number];

let seed = 2026;
export function reseed(value: number): void {
  seed = value;
}
function rand(): number {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const around = (amount: number) => (rand() - 0.5) * 2 * amount;
const n1 = (v: number) => Math.round(v * 10) / 10;
const jitter = (pts: readonly Pt[], amount: number): Pt[] =>
  pts.map(([x, y]) => [x + around(amount), y + around(amount)]);

/** Smooth curve through the points (Catmull-Rom as cubic Beziers). */
function curve(pts: readonly Pt[], closed = false, tension = 1): string {
  const len = pts.length;
  const at = (i: number): Pt =>
    pts[closed ? (i + len) % len : Math.max(0, Math.min(len - 1, i))] as Pt;
  let d = `M${n1(at(0)[0])} ${n1(at(0)[1])}`;
  const last = closed ? len : len - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = tension / 6;
    d += `C${n1(p1[0] + (p2[0] - p0[0]) * k)} ${n1(p1[1] + (p2[1] - p0[1]) * k)} ${n1(
      p2[0] - (p3[0] - p1[0]) * k,
    )} ${n1(p2[1] - (p3[1] - p1[1]) * k)} ${n1(p2[0])} ${n1(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

export type Colour = 'ink' | 'white' | 'oxblood' | 'blue' | 'buff';

export interface Stroke {
  w?: number;
  c?: Colour;
  o?: number;
  /** how many passes of the pencil */
  n?: number;
  j?: number;
  /** 0 gives straight segments, 1 a smooth curve */
  t?: number;
}

const path = (d: string, c: Colour, w: number, o: number, mark = '') =>
  `<path ${mark}d="${d}" style="stroke:var(--${c})" stroke-width="${n1(w)}" opacity="${n1(o)}"/>`;

/** A line gone over several times, never quite in the same place. */
export function line(
  pts: readonly Pt[],
  { w = 2, c = 'ink', o = 0.9, n = 2, j = 1.3, t = 1 }: Stroke = {},
): string {
  let out = '';
  for (let i = 0; i < n; i++) {
    // "m" marks the first pass: the underdrawing in the opening is traced from these
    const [width, opacity, mark] = i ? [w * (0.3 + rand() * 0.35), o * 0.7, ''] : [w, o, 'class="m" '];
    out += path(curve(jitter(pts, j), false, t), c, width, opacity, mark);
  }
  return out;
}

/** A soft patch of pastel that deliberately misses its outline a little. */
export function patch(pts: readonly Pt[], c: Colour, o = 0.9, t = 1, j = 2.5): string {
  const [dx, dy] = [around(2.5), around(2.5)];
  const moved = jitter(pts, j).map(([x, y]): Pt => [x + dx, y + dy]);
  return `<path class="patch" d="${curve(moved, true, t)}" style="fill:var(--${c})" opacity="${o}"/>`;
}

/** Parallel shading strokes inside a shape, overshooting here and there. */
export function hatch(
  poly: readonly Pt[],
  angle: number,
  gap: number,
  { w = 1, c = 'ink', o = 0.55 }: Stroke = {},
): string {
  const a = (angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  const turned = poly.map(([x, y]): Pt => [x * cos + y * sin, y * cos - x * sin]);
  const ys = turned.map((p) => p[1]);
  const back = (x: number, y: number) => `${n1(x * cos - y * sin)} ${n1(x * sin + y * cos)}`;
  let d = '';
  for (let y = Math.min(...ys) + gap / 2; y < Math.max(...ys); y += gap * (0.75 + rand() * 0.5)) {
    const xs: number[] = [];
    turned.forEach((p, i) => {
      const q = turned[(i + 1) % turned.length] as Pt;
      if (p[1] <= y !== q[1] <= y) xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    });
    xs.sort((m, k) => m - k);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x1 = (xs[i] as number) + around(4);
      const x2 = (xs[i + 1] as number) + around(4);
      if (x2 - x1 < 2) continue;
      d += `M${back(x1, y + around(1.5))}Q${back((x1 + x2) / 2, y + around(3))} ${back(x2, y + around(1.5))}`;
    }
  }
  return path(d, c, w, o);
}

/** A loose closed loop, drawn by points around an ellipse. */
export function loop(cx: number, cy: number, rx: number, ry: number, from = 0, sweep = 390): Pt[] {
  const steps = Math.max(5, Math.round(sweep / 40));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + (sweep * i) / steps) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as const;
  });
}

export const group = (cls: string, body: string, filter = ''): string =>
  `<g class="${cls}"${filter ? ` filter="url(#${filter})"` : ''}>${body}</g>`;
