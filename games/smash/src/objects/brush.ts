/** The strokes the painter uses on every object: outlines, fills, flowers. */
import { INK, LIME } from '../art/palette';
import type { Pt } from '../geom';

export type Ctx = CanvasRenderingContext2D;

export function trace(ctx: Ctx, points: Pt[]): void {
  ctx.beginPath();
  points.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  ctx.closePath();
}

/** Fills and inks the present path. */
export function enamel(ctx: Ctx, color: string, width = 2): void {
  ctx.fillStyle = color;
  ctx.fill();
  if (width) {
    ctx.lineWidth = width;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

export function disc(ctx: Ctx, x: number, y: number, r: number, color: string, width = 2): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  enamel(ctx, color, width);
}

export function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number | number[], color: string, width = 2): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  enamel(ctx, color, width);
}

export function line(ctx: Ctx, color: string, width: number, path: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(path));
}

export function fill(ctx: Ctx, color: string, path: string, width = 0): void {
  const p = new Path2D(path);
  ctx.fillStyle = color;
  ctx.fill(p);
  if (width) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = width;
    ctx.stroke(p);
  }
}

export function blossom(ctx: Ctx, x: number, y: number, r: number, petal: string, heart: string): void {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, r * 0.34, a, 0, Math.PI * 2);
    enamel(ctx, petal, 1.2);
  }
  disc(ctx, x, y, r * 0.34, heart, 1.2);
}

export function leafAt(ctx: Ctx, x: number, y: number, len: number, turn: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.45, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.45, 0, 0);
  enamel(ctx, LIME, 1.3);
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(len * 0.8, 0);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

/** A polygon standing for a circle. */
export const ring = (x: number, y: number, r: number, corners = 12, turn = 0): Pt[] =>
  Array.from({ length: corners }, (_, i) => {
    const a = turn + (i / corners) * Math.PI * 2;
    return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
  });

export const quad = (x0: number, y0: number, x1: number, y1: number): Pt[] => [
  { x: x0, y: y0 },
  { x: x1, y: y0 },
  { x: x1, y: y1 },
  { x: x0, y: y1 },
];

/** A thick straight bar from a to b, as a polygon. */
export function bar(a: Pt, b: Pt, wide: number): Pt[] {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const nx = (-(b.y - a.y) / d) * (wide / 2);
  const ny = ((b.x - a.x) / d) * (wide / 2);
  return [
    { x: a.x + nx, y: a.y + ny },
    { x: b.x + nx, y: b.y + ny },
    { x: b.x - nx, y: b.y - ny },
    { x: a.x - nx, y: a.y - ny },
  ];
}
