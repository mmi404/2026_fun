/** Composes the picture on a plate: sky band, ground, mortar, rising line and the shell. */
import { INDIGO, INKS, PAPER } from './palette';
import { addGrain, makeCanvas, printBlocks, type Block } from './print';
import type { Design } from './shells/designs';
import type { Mark, Point } from './shells/geometry';

export interface PlateLayout {
  /** Burst centre and radius in canvas pixels, and the height of the ground line. */
  cx: number;
  cy: number;
  r: number;
  ground: number;
  unit: number;
}

export function plateLayout(w: number, h: number, dpr: number): PlateLayout {
  const ground = h - Math.max(14 * dpr, h * 0.07);
  return { cx: w / 2, cy: h * 0.45, r: Math.min(w * 0.45, h * 0.4), ground, unit: dpr };
}

export function tracePath(ctx: CanvasRenderingContext2D, pts: Point[], x: number, y: number, r: number): void {
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(x + px * r, y + py * r) : ctx.moveTo(x + px * r, y + py * r)));
  ctx.closePath();
}

/** One block per ink, carved lines included, in the order the inks are laid on. */
export function markBlocks(marks: Mark[], x: number, y: number, r: number, inkColor: (ink: number) => string): Block[] {
  const colors = [...new Set(marks.filter((m) => !m.cut).map((m) => inkColor(m.ink)))];
  return colors.map((color) => ({
    color,
    draw(ctx) {
      for (const mark of marks) {
        if (inkColor(mark.ink) !== color) continue;
        ctx.globalCompositeOperation = mark.cut ? 'destination-out' : 'source-over';
        tracePath(ctx, mark.pts, x, y, r);
        ctx.fill();
      }
    },
  }));
}

/** A thin key line a hair out of register, as on a hand-pulled print. */
function keyLines(ctx: CanvasRenderingContext2D, marks: Mark[], x: number, y: number, r: number, unit: number): void {
  ctx.save();
  ctx.strokeStyle = INDIGO;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 0.55 * unit;
  ctx.lineJoin = 'round';
  for (const mark of marks) {
    if (mark.cut) continue;
    tracePath(ctx, mark.pts, x + 0.7 * unit, y + 0.5 * unit, r);
    ctx.stroke();
  }
  ctx.restore();
}

/** Graded colour brushed on the block, the old bokashi. */
function band(ctx: CanvasRenderingContext2D, w: number, from: number, to: number, color: string, alpha: number): void {
  const layer = makeCanvas(w, Math.abs(to - from));
  const c = layer.getContext('2d')!;
  const down = to > from;
  const g = c.createLinearGradient(0, down ? 0 : layer.height, 0, down ? layer.height : 0);
  g.addColorStop(0, color);
  g.addColorStop(0.3, color + 'b0');
  g.addColorStop(1, color + '00');
  c.fillStyle = g;
  c.fillRect(0, 0, layer.width, layer.height);
  addGrain(c, 0.7);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(layer, 0, Math.min(from, to));
  ctx.restore();
}

/** Sky bands, ground line and the mortar tube the shell leaves from. */
export function drawSetting(ctx: CanvasRenderingContext2D, layout: PlateLayout, night: boolean): void {
  const { width: w, height: h } = ctx.canvas;
  const { ground, unit: u } = layout;
  const line = night ? PAPER : INDIGO;
  if (night) {
    band(ctx, w, 0, h * 0.2, '#000000', 0.45);
    band(ctx, w, ground, h * 0.52, PAPER, 0.17);
  } else {
    band(ctx, w, 0, h * 0.15, INDIGO, 0.95);
    band(ctx, w, ground, h * 0.66, INKS[2], 0.42);
    band(ctx, w, h, ground, INKS[0], 0.6);
  }
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = line;
  ctx.globalAlpha = night ? 0.55 : 0.85;
  ctx.lineWidth = u;
  ctx.beginPath();
  ctx.moveTo(0, ground);
  ctx.lineTo(w, ground);
  ctx.stroke();
  // broken strokes of river water below the bank
  ctx.lineWidth = 0.7 * u;
  const below = h - ground;
  // by night the bank is left bare, for the line of words printed there
  (night ? [] : [
    [0.05, 0.28, 0.14], [0.56, 0.3, 0.2], [0.83, 0.52, 0.11], [0.2, 0.55, 0.17], [0.44, 0.74, 0.12], [0.68, 0.77, 0.16],
  ]).forEach(([x, y, len]) => {
    ctx.beginPath();
    ctx.moveTo(x! * w, ground + y! * below);
    ctx.lineTo((x! + len!) * w, ground + y! * below);
    ctx.stroke();
  });
  // tufts
  ctx.lineWidth = 0.7 * u;
  for (const at of [0.07, 0.19, 0.33, 0.66, 0.74]) {
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(at * w + k * 1.6 * u, ground);
      ctx.quadraticCurveTo(at * w + k * 2.6 * u, ground - 4 * u, at * w + k * 4 * u, ground - (6 - Math.abs(k)) * u);
      ctx.stroke();
    }
  }
  ctx.restore();
  drawMortar(ctx, layout, night);
}

/** A bound bamboo tube with its two stakes. */
export function drawMortar(ctx: CanvasRenderingContext2D, layout: PlateLayout, night = true): void {
  const { cx, ground, unit: u } = layout;
  const line = night ? PAPER : INDIGO;
  const top = ground - 17 * u;
  ctx.save();
  ctx.strokeStyle = line;
  ctx.globalAlpha = 1;
  ctx.fillStyle = night ? INDIGO : PAPER;
  ctx.fillRect(cx - 4.5 * u, top, 9 * u, 17 * u);
  ctx.lineWidth = u;
  ctx.strokeRect(cx - 4.5 * u, top, 9 * u, 17 * u);
  ctx.fillStyle = line;
  for (const y of [2.5, 8, 13.5]) ctx.fillRect(cx - 5.5 * u, top + y * u, 11 * u, 1.6 * u);
  ctx.beginPath();
  ctx.moveTo(cx - 5 * u, top + 5 * u);
  ctx.lineTo(cx - 11 * u, ground);
  ctx.moveTo(cx + 5 * u, top + 5 * u);
  ctx.lineTo(cx + 11 * u, ground);
  ctx.stroke();
  ctx.restore();
}

/** The dotted line of the rise, drawn as a catalogue diagram would. */
function riseLine(ctx: CanvasRenderingContext2D, layout: PlateLayout, riseTo: number): void {
  const { cx, cy, ground, r, unit: u } = layout;
  ctx.save();
  ctx.fillStyle = INDIGO;
  ctx.globalAlpha = 0.6;
  const from = ground - 22 * u;
  const to = cy + r * riseTo;
  for (let y = from, i = 0; y > to; y -= 6 * u, i++) {
    ctx.beginPath();
    ctx.arc(cx + Math.sin(i * 0.55) * 1.2 * u, y, (1.5 - (i % 2) * 0.5) * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The casing cut through, showing how the stars are packed, with its fuse. */
function crossSection(ctx: CanvasRenderingContext2D, layout: PlateLayout, design: Design, color: (ink: number) => string): void {
  const { width: w } = ctx.canvas;
  const { ground, unit: u } = layout;
  const r = 19 * u;
  const x = w - r - 9 * u;
  const y = ground - r - 11 * u;
  ctx.save();
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INDIGO;
  ctx.lineWidth = u;
  for (const radius of [r, r - 3 * u]) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x - r * 0.6, y - r * 0.8);
  ctx.quadraticCurveTo(x - r * 1.05, y - r * 1.35, x - r * 0.65, y - r * 1.5);
  ctx.stroke();
  ctx.lineWidth = 0.5 * u;
  for (const [at, count, ink] of design.section) {
    ctx.fillStyle = color(ink);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * at * (r - 3 * u), y + Math.sin(a) * at * (r - 3 * u), 1.9 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

export interface PlateOptions {
  dpr: number;
  /** At night the shell itself is left to the sky canvas. */
  night: boolean;
  inkColor: (ink: number) => string;
}

export function drawPlate(canvas: HTMLCanvasElement, design: Design, { dpr, night, inkColor }: PlateOptions): void {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const layout = plateLayout(canvas.width, canvas.height, dpr);
  drawSetting(ctx, layout, night);
  if (night) return;
  riseLine(ctx, layout, design.riseTo);
  const { cx, cy, r } = layout;
  printBlocks(ctx, markBlocks(design.marks, cx, cy, r, inkColor), { multiply: true, bleed: 2.4 * dpr });
  keyLines(ctx, design.marks, cx, cy, r, dpr);
  crossSection(ctx, layout, design, inkColor);
}
