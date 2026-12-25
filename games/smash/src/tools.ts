/** What the player strikes with: a hammer, or a great rubber stamp. Sizes are CSS pixels on a 360 px panel. */
import { CREAM, INK, ORANGE, RED, RED_DEEP, YELLOW } from './art/palette';
import type { Tool } from './crash';
import type { Pt } from './geom';
import { box, enamel, type Ctx } from './objects/brush';
import { letter } from './words';

export type { Tool } from './crash';
export const TOOLS: Tool[] = ['hammer', 'stamp'];

/** From letting go to the blow, in ms: long enough to see it come, too short to feel late. */
export const SWING = 95;

const WOOD = '#C98A3C';
const WOOD_DARK = '#9C6526';
const STEEL = '#DDE2EC';
const STEEL_DARK = '#8C95A8';

interface Shape {
  /** the box it is painted in, around the point that strikes */
  x: number;
  y: number;
  w: number;
  h: number;
}
const SHAPE: Record<Tool, Shape> = {
  hammer: { x: -8, y: -50, w: 124, h: 292 },
  stamp: { x: -92, y: -178, w: 184, h: 186 },
};
/** The hand holds the hammer here, seen from the face that strikes. */
const GRIP: Pt = { x: 58, y: 200 };

function hammer(g: Ctx): void {
  box(g, 47, 10, 22, 218, [4, 4, 11, 11], WOOD, 4);
  g.fillStyle = WOOD_DARK;
  g.fillRect(60, 40, 7, 178);
  box(g, 45, 150, 26, 74, [6, 6, 13, 13], RED, 4);
  // the head: a broad face on the left, a wedge on the right
  g.beginPath();
  g.moveTo(24, -28);
  g.lineTo(82, -28);
  g.lineTo(110, -8);
  g.lineTo(110, 10);
  g.lineTo(82, 28);
  g.lineTo(24, 28);
  g.closePath();
  enamel(g, STEEL, 4);
  g.fillStyle = STEEL_DARK;
  g.beginPath();
  g.moveTo(26, 10);
  g.lineTo(107, 10);
  g.lineTo(81, 26);
  g.lineTo(26, 26);
  g.fill();
  box(g, 0, -36, 26, 72, 7, STEEL, 4);
  g.fillStyle = STEEL_DARK;
  g.fillRect(3, 14, 20, 17);
  g.fillStyle = '#fff';
  g.fillRect(6, -28, 5, 26);
  g.fillRect(34, -21, 40, 5);
}

function stamp(g: Ctx, word: string, font: string): void {
  // a turned handle on a block, rubber underneath
  g.beginPath();
  g.moveTo(-17, -78);
  g.bezierCurveTo(-8, -98, -11, -112, -26, -126);
  g.bezierCurveTo(-44, -148, -26, -172, 0, -172);
  g.bezierCurveTo(26, -172, 44, -148, 26, -126);
  g.bezierCurveTo(11, -112, 8, -98, 17, -78);
  g.closePath();
  enamel(g, WOOD, 4);
  g.fillStyle = '#fff';
  g.beginPath();
  g.ellipse(-14, -154, 5, 9, 0.6, 0, Math.PI * 2);
  g.fill();
  box(g, -34, -86, 68, 16, 5, YELLOW, 4);
  box(g, -84, -74, 168, 58, 9, RED, 4);
  box(g, -78, -18, 156, 18, [0, 0, 5, 5], RED_DEEP, 4);
  letter(g, word, { x: -80, y: -72, w: 160, h: 54 }, { font, color: CREAM, flat: true, lines: 1 });
}

export interface Sprite {
  canvas: HTMLCanvasElement;
  shape: Shape;
  scale: number;
}

/** `scale` is canvas pixels per unit; `word` is lettered on the stamp. */
export function paintTool(tool: Tool, scale: number, word: string, font: string): Sprite {
  const shape = SHAPE[tool];
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(shape.w * scale);
  canvas.height = Math.ceil(shape.h * scale);
  const g = canvas.getContext('2d')!;
  g.scale(scale, scale);
  g.translate(-shape.x, -shape.y);
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = INK;
  g.fillStyle = ORANGE;
  if (tool === 'hammer') hammer(g);
  else stamp(g, word, font);
  return { canvas, shape, scale };
}

export interface Pose {
  /** where the striking point is, from the point it will strike */
  x: number;
  y: number;
  turn: number;
  alpha: number;
}

const STRUCK = -0.16;
/** The hammer turns in the hand, and the hand itself lifts. */
function swung(turn: number, lift: Pt): Pose {
  const at = (a: number): Pt => ({ x: GRIP.x * Math.cos(a) - GRIP.y * Math.sin(a), y: GRIP.x * Math.sin(a) + GRIP.y * Math.cos(a) });
  const hand = at(STRUCK);
  const now = at(turn);
  return { x: hand.x - now.x + lift.x, y: hand.y - now.y + lift.y, turn, alpha: 1 };
}

/** Drawn back: 0 is just picked up, 1 is as far as it goes. */
export function raised(tool: Tool, k: number): Pose {
  if (tool === 'stamp') return { x: 0, y: -34 - 96 * k, turn: 0.05 * Math.sin(k * 5), alpha: 1 };
  return swung(STRUCK + 0.34 + 0.5 * k, { x: -6 * k, y: -78 * k });
}

/** On its way down: t runs 0..1 and ends exactly on the mark. */
export function falling(tool: Tool, from: number, t: number): Pose {
  const k = t * t;
  const a = raised(tool, from);
  if (tool === 'stamp') return { x: 0, y: a.y * (1 - k), turn: a.turn * (1 - k), alpha: 1 };
  return swung(a.turn + (STRUCK - a.turn) * k, { x: -6 * from * (1 - k), y: -78 * from * (1 - k) });
}

/** After the blow: it stays for the freeze, goes on through, and is gone. Undefined once it has left. */
export function after(tool: Tool, ms: number, hold: number): Pose | undefined {
  const t = (ms - hold) / 240;
  if (t >= 1) return undefined;
  const k = Math.max(0, t);
  const alpha = 1 - k * k;
  if (tool === 'stamp') return { x: 0, y: k ? 34 * Math.sin(k * Math.PI) - 120 * k * k : 0, turn: 0, alpha };
  return { ...swung(STRUCK - 0.75 * Math.sqrt(k), { x: 10 * k, y: 70 * k }), alpha };
}
