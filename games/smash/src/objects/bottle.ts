/** The painted glass bottle. Its shards are cut from this picture. */
import { BLUE, CREAM, GREEN, GREEN_DEEP, INK, LIME, ORANGE, PINK, PINK_DEEP, PINK_LIGHT, RED, SKY, YELLOW } from '../art/palette';
import { HALF, outline, TALL } from '../shape';
import { shatter } from '../shatter';
import { breakGlass } from '../sounds';
import { letter } from '../words';
import { blossom, leafAt, trace } from './brush';
import { sheet, type Label, type Smashable } from './types';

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

function paintBottle(scale: number, { words, year, font }: Label): HTMLCanvasElement {
  const { canvas, ctx } = sheet(HALF, TALL, scale);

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

  if (words) {
    // a sign-painter's label over the whole body, for the player's own words
    fill(PINK, -HALF, 156, 2 * HALF, 126);
    fill(PINK_DEEP, 26, 156, HALF, 126);
    scallops(ctx, 158, 1);
    scallops(ctx, 280, -1);
    ctx.beginPath();
    ctx.roundRect(-52, 171, 104, 96, 16);
    ctx.fillStyle = CREAM;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    letter(ctx, words, { x: -51, y: 172, w: 102, h: 94 }, { font, top: RED, bottom: BLUE, keyline: CREAM });
  } else {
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
  }

  // a lotus at the foot, tucked away when the sign takes its place
  if (!words) {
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
  }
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

export const bottle: Smashable = {
  kind: 'bottle',
  half: HALF,
  tall: TALL,
  outline,
  paint(scale, label) {
    const whole = paintBottle(scale, label);
    return { whole, broken: whole };
  },
  parts: (hit, power, rand) => shatter(outline, hit, 27 + power * 16 + rand() * 2, rand).map((p) => ({ points: p.points, edge: '#D9FFE6' })),
  collapse: 0,
  crumbs: ['#fff', '#D9FFE6', YELLOW, '#8FE3B0'],
  sound: (sound, power) => sound.play((ac, out) => breakGlass(ac, out, power)),
};
