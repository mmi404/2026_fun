/** The painted glass bottle, drawn once into its own canvas; shards are cut from that picture. */
import { BLUE, CREAM, GREEN, GREEN_DEEP, INK, LIME, ORANGE, PINK, PINK_DEEP, PINK_LIGHT, RED, SKY, YELLOW } from './art/palette';
import { HALF, outline, TALL } from './shape';

export const MARGIN = 6;

export function trace(ctx: CanvasRenderingContext2D, points: { x: number; y: number }[]): void {
  ctx.beginPath();
  points.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  ctx.closePath();
}

function blossom(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, petal: string, heart: string): void {
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = INK;
  ctx.fillStyle = petal;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, r * 0.34, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = heart;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function leafAt(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, turn: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.45, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.45, 0, 0);
  ctx.fillStyle = LIME;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(len * 0.8, 0);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function scallops(ctx: CanvasRenderingContext2D, y: number, down: 1 | -1): void {
  ctx.fillStyle = YELLOW;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-HALF - 8, y - 6 * down);
  for (let x = -HALF - 8; x < HALF + 8; x += 12) {
    ctx.lineTo(x, y);
    ctx.quadraticCurveTo(x + 6, y + 9 * down, x + 12, y);
  }
  ctx.lineTo(HALF + 8, y - 6 * down);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/** `scale` is canvas pixels per bottle unit. */
export function paintBottle(scale: number, year: string, font: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((2 * HALF + 2 * MARGIN) * scale);
  canvas.height = Math.ceil((TALL + 2 * MARGIN) * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.translate(HALF + MARGIN, MARGIN);
  ctx.lineJoin = ctx.lineCap = 'round';

  ctx.save();
  trace(ctx, outline);
  ctx.clip();
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  // glass in three steps
  fill(GREEN, -HALF, 0, 2 * HALF, TALL);
  const shade = (color: string, path: string) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  };
  shade(GREEN_DEEP, 'M8 0C9 70 6 96 24 116C42 134 38 150 37 165C32 190 30 205 39 235C43 255 40 290 30 300L60 300L60 0Z');
  shade(LIME, 'M-10 34C-11 80-8 100-24 120C-42 136-44 150-42 168C-38 186-36 208-42 236C-46 256-44 280-40 292L-52 292L-52 150C-52 112-14 108-10 80Z');
  const stroke = (color: string, width: number, path: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  };
  stroke('#E9FFF0', 4, 'M-8 40V76C-9 98-22 108-34 122');
  stroke('#E9FFF0', 3, 'M-44 140q-3 12 0 26M-44 256v22');
  stroke('#BFF2D0', 1.6, 'M-36 138q-5 14-2 30M44 252q2 16-2 30');

  // a painted sprig on the shoulder
  stroke(INK, 3.4, 'M-34 150C-16 124 14 150 36 132');
  stroke(LIME, 1.6, 'M-34 150C-16 124 14 150 36 132');
  for (const [x, y, turn] of [[-24, 141, -2.3], [-20, 140, 1.2], [13, 141, 2.2], [20, 140, -1], [-2, 138, -1.7]] as const) leafAt(ctx, x, y, 15, turn);
  blossom(ctx, -34, 149, 10, YELLOW, RED);
  blossom(ctx, 2, 139, 13, PINK, YELLOW);
  blossom(ctx, 36, 132, 9, YELLOW, RED);
  ctx.fillStyle = '#fff';
  for (const [x, y] of [[-17, 127], [-11, 156], [19, 123], [27, 150], [0, 116]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // neck foil
  fill(YELLOW, -HALF, 46, 2 * HALF, 20);
  fill(ORANGE, 6, 46, HALF, 20);
  stroke(INK, 1.6, 'M-22 46H22M-22 66H22');
  ctx.fillStyle = RED;
  for (let x = -12; x <= 12; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 50);
    ctx.lineTo(x + 3.5, 56);
    ctx.lineTo(x, 62);
    ctx.lineTo(x - 3.5, 56);
    ctx.fill();
  }

  // the label
  fill(PINK, -HALF, 170, 2 * HALF, 80);
  fill(PINK_DEEP, 26, 170, HALF, 80);
  scallops(ctx, 172, 1);
  scallops(ctx, 248, -1);
  ctx.beginPath();
  ctx.ellipse(0, 210, 47, 27, 0, 0, Math.PI * 2);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 210, 43, 23, 0, 0, Math.PI * 2);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = BLUE;
  ctx.stroke();

  // the year, two colours split across the whole word
  let size = 36;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `${size}px ${font}`;
  const wide = ctx.measureText(year).width;
  if (wide > 74) size *= 74 / wide;
  ctx.font = `${size}px ${font}`;
  const m = ctx.measureText(year);
  const baseline = 210 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  const half = baseline - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillStyle = INK;
  ctx.fillText(year, 2.2, baseline + 2.4);
  for (const [color, top, bottom] of [[RED, 170, half], [BLUE, half, 250]] as const) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-HALF, top, 2 * HALF, bottom - top);
    ctx.clip();
    ctx.fillStyle = color;
    ctx.fillText(year, 0, baseline);
    ctx.restore();
  }

  // a lotus at the foot
  const petal = (turn: number, len: number, color: string) => {
    ctx.save();
    ctx.translate(0, 291);
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-11, -len * 0.3, -8, -len * 0.75, 0, -len);
    ctx.bezierCurveTo(8, -len * 0.75, 11, -len * 0.3, 0, 0);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  };
  for (const [turn, len, color] of [[-1.35, 26, PINK], [1.35, 26, PINK], [-0.8, 30, PINK_LIGHT], [0.8, 30, PINK_LIGHT], [-0.35, 32, CREAM], [0.35, 32, CREAM], [0, 27, PINK]] as const) petal(turn, len, color);
  stroke(SKY, 2.4, 'M-50 294q8-5 16 0t16 0M18 294q8-5 16 0t16 0');

  // tin crown cap
  fill(YELLOW, -30, 0, 60, 20);
  fill(ORANGE, 7, 0, 30, 20);
  fill(RED, -30, 0, 60, 6);
  stroke(INK, 1.4, 'M-22 6H22M-15 7v12M-8 7v12M-1 7v12M6 7v12M13 7v12');
  stroke(CREAM, 2, 'M-12 2.8H4');
  stroke(INK, 2.4, 'M-24 19.5H24M-18 34.5H18');
  ctx.restore();

  trace(ctx, outline);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.stroke();
  return canvas;
}
