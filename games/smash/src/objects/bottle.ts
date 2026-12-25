/** The painted glass bottle. Its shards are cut from this picture. */
import { CREAM, GREEN, GREEN_DEEP, INK, LIME, ORANGE, PINK, PINK_DEEP, RED, YELLOW } from '../art/palette';
import { HALF, outline, TALL } from '../shape';
import { shatter } from '../shatter';
import { breakGlass } from '../sounds';
import { letter } from '../words';
import { trace } from './brush';
import { sheet, type Label, type Smashable } from './types';

/** Where the words go, in object units. */
const LABEL = { y: 146, w: 144, h: 126 };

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
  shade(GREEN_DEEP, 'M9 0C10 52 8 76 34 92C58 106 58 124 56 142L56 300L90 300L90 0Z');
  shade(LIME, 'M-13 34C-14 64-12 84-40 98C-64 110-68 124-66 142L-66 300L-90 300L-90 0Z');
  const stroke = (color: string, width: number, path: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  };
  stroke('#E9FFF0', 4.5, 'M-10 38V44M-10 68C-11 84-28 90-46 102');

  // neck foil
  fill(YELLOW, -HALF, 44, 2 * HALF, 18);
  fill(ORANGE, 8, 44, HALF, 18);
  stroke(INK, 1.8, 'M-26 44H26M-26 62H26');

  // one big label for the player's words, or the year until there are any
  fill(PINK, -HALF, LABEL.y - 13, 2 * HALF, LABEL.h + 26);
  fill(PINK_DEEP, 56, LABEL.y - 13, HALF, LABEL.h + 26);
  ctx.beginPath();
  ctx.roundRect(-LABEL.w / 2, LABEL.y, LABEL.w, LABEL.h, 16);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  letter(ctx, words || year, { x: -LABEL.w / 2 + 2, y: LABEL.y - 5, w: LABEL.w - 6, h: LABEL.h + 8 }, { font, color: RED, flat: true });

  // tin crown cap
  fill(YELLOW, -34, 0, 68, 20);
  fill(ORANGE, 9, 0, 34, 20);
  fill(RED, -34, 0, 68, 6);
  stroke(INK, 1.4, 'M-26 6H26M-18 7v12M-9 7v12M0 7v12M9 7v12M18 7v12');
  stroke(CREAM, 2, 'M-14 2.8H5');
  stroke(INK, 2.4, 'M-28 19.5H28M-22 34.5H22');
  ctx.restore();

  trace(ctx, outline);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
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
