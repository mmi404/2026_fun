/** A twin-bell alarm clock: bells, hands, springs and wheels fly, and it rings once more. */
import { BLUE, CREAM, GREEN, INK, ORANGE, PINK, RED, RED_DEEP, SKY, YELLOW } from '../art/palette';
import type { Pt } from '../geom';
import { shatter } from '../shatter';
import { breakClock } from '../sounds';
import { letter } from '../words';
import { bar, blossom, box, disc, enamel, line, ring, trace, type Ctx } from './brush';
import { lay, sheet, type Art, type Label, type Part, type Smashable } from './types';

const HALF = 132;
const TALL = 294;
const HUB: Pt = { x: 0, y: 170 };
const RIM = 106;
const DIAL = 86;
const PLATE = { x: -114, y: 180, w: 228, h: 68 };
const p = (x: number, y: number): Pt => ({ x, y });

/** one minute to midnight */
const HOUR = -0.012;
const MINUTE = -Math.PI / 30;
const at = (angle: number, r: number) => p(HUB.x + Math.sin(angle) * r, HUB.y - Math.cos(angle) * r);
const hand = (angle: number, long: number) => [at(angle + Math.PI, 14), at(angle, long)] as const;

function drawHand(g: Ctx, angle: number, long: number, wide: number): void {
  const [tail, tip] = hand(angle, long);
  const neck = at(angle, long - 16);
  trace(g, bar(tail, neck, wide));
  enamel(g, INK, 0);
  const side = bar(neck, tip, wide * 2.4);
  trace(g, [side[0]!, tip, side[3]!]);
  enamel(g, RED, 2);
}

const hands = (g: Ctx, turn = 0) => {
  drawHand(g, HOUR + turn / 12, 50, 9);
  drawHand(g, MINUTE + turn, 74, 6);
  disc(g, HUB.x, HUB.y, 8, YELLOW, 2.4);
};

const BELLS = [-1, 1] as const;
const bellAt = (side: number) => p(side * 70, 54);
function bell(g: Ctx, side: number): void {
  const c = bellAt(side);
  g.save();
  g.translate(c.x, c.y);
  g.rotate(side * 0.5);
  g.beginPath();
  g.ellipse(0, 4, 42, 36, 0, Math.PI, 0);
  g.closePath();
  enamel(g, YELLOW, 3);
  g.beginPath();
  g.ellipse(9, 4, 30, 31, 0, Math.PI * 1.5, 0);
  g.lineTo(9, 4);
  enamel(g, ORANGE, 0);
  line(g, '#fff', 4, 'M-30-6Q-26-24-10-28');
  box(g, -46, 2, 92, 10, 5, YELLOW, 2.6);
  disc(g, 0, -33, 6, RED, 2.2);
  g.restore();
}
const bellPoints = (side: number): Pt[] => {
  const c = bellAt(side);
  const cos = Math.cos(side * 0.5);
  const sin = Math.sin(side * 0.5);
  return [p(-46, 12), p(-44, -4), p(-30, -26), p(0, -38), p(30, -26), p(44, -4), p(46, 12)].map((q) =>
    p(c.x + q.x * cos - q.y * sin, c.y + q.x * sin + q.y * cos),
  );
};

function hammer(g: Ctx): void {
  box(g, -4, 30, 8, 40, 2, '#DDE2EC', 2);
  disc(g, 0, 30, 12, RED, 2.6);
  disc(g, -4, 26, 3, '#fff', 0);
}

function handle(g: Ctx): void {
  for (const [color, wide] of [[INK, 14], [ORANGE, 8], [YELLOW, 3]] as const) line(g, color, wide, 'M-62 34C-52-6 52-6 62 34');
}

const FEET: [Pt, Pt][] = [[p(-62, 252), p(-96, 286)], [p(62, 252), p(96, 286)]];
function foot(g: Ctx, [from, to]: [Pt, Pt]): void {
  trace(g, bar(from, to, 16));
  enamel(g, YELLOW, 2.6);
  disc(g, to.x, to.y, 9, ORANGE, 2.6);
}

/** Rim, beading and dial. */
function body(g: Ctx, { words, year, font }: Label): void {
  disc(g, HUB.x, HUB.y, RIM, RED, 4);
  g.beginPath();
  g.arc(HUB.x, HUB.y, RIM - 3, -0.3, 2.4);
  g.arc(HUB.x - 6, HUB.y - 6, DIAL + 6, 2.4, -0.3, true);
  enamel(g, RED_DEEP, 0);
  disc(g, HUB.x, HUB.y, DIAL + 7, YELLOW, 2.4);
  for (let i = 0; i < 12; i++) {
    const c = at((i / 12) * Math.PI * 2 + Math.PI / 12, RIM - 7);
    blossom(g, c.x, c.y, 6.5, i % 2 ? PINK : CREAM, i % 2 ? YELLOW : RED);
  }
  disc(g, HUB.x, HUB.y, DIAL, CREAM, 3);
  g.strokeStyle = SKY;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(HUB.x, HUB.y, DIAL - 7, 0, Math.PI * 2);
  g.stroke();
  const bangla = /[\u0980-\u09ff]/.test(year);
  g.font = "700 19px 'Baloo Da 2'";
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = BLUE;
  for (let n = 1; n <= 12; n++) {
    // the year takes the place of the lowest hours
    if (!words && n > 4 && n < 8) continue;
    const c = at((n / 12) * Math.PI * 2, DIAL - 18);
    g.fillText(bangla ? n.toLocaleString('bn-BD') : String(n), c.x, c.y + 1);
  }
  if (!words) letter(g, year, { x: -46, y: 188, w: 92, h: 40 }, { font, top: RED, bottom: GREEN, keyline: CREAM });
}

/** The name plate tied across the clock, for the player's words. */
function plate(g: Ctx, { words, font }: Label): void {
  const { x, y, w, h } = PLATE;
  box(g, x, y, w, h, 12, PINK, 3);
  box(g, x + 5, y + 5, w - 10, h - 10, 8, CREAM, 2);
  for (const sx of [x + 2.8, x + w - 2.8]) disc(g, sx, y + h / 2, 2.4, YELLOW, 1);
  letter(g, words, { x: x + 8, y: y + 6, w: w - 16, h: h - 12 }, { font, top: RED, bottom: BLUE, keyline: CREAM, lines: 2 });
}

function fittings(g: Ctx, shake = 0): void {
  handle(g);
  g.save();
  g.translate(Math.sin(shake * 40) * 4 * Math.sign(shake), 0);
  hammer(g);
  g.restore();
  for (const side of BELLS) {
    g.save();
    g.translate(shake ? Math.sin(shake * 47 + side) * 3 : 0, 0);
    bell(g, side);
    g.restore();
  }
  FEET.forEach((f) => foot(g, f));
}

function paint(scale: number, label: Label): Art {
  const layer = () => sheet(HALF, TALL, scale);
  const broken = layer();
  body(broken.ctx, label);
  const banner = layer();
  if (label.words) plate(banner.ctx, label);
  const whole = layer();
  fittings(whole.ctx);
  lay(whole.ctx, broken.canvas, HALF, TALL);
  // the shine of the glass, along the edge where it hides no numeral
  line(whole.ctx, 'rgba(255,255,255,.95)', 3, `M-80 154Q-78 138-70 126`);
  hands(whole.ctx);
  lay(whole.ctx, banner.canvas, HALF, TALL);
  return { whole: whole.canvas, broken: broken.canvas, layers: { banner: banner.canvas, words: banner.canvas } };
}

/** It knows. The bells rattle and the hands race. */
function dying(g: Ctx, art: Art, t: number, gentle: boolean): void {
  fittings(g, gentle ? 0 : t);
  lay(g, art.broken, HALF, TALL);
  hands(g, gentle ? 0 : t * t * 18);
  lay(g, art.layers!.banner!, HALF, TALL);
}

function gear(g: Ctx, c: Pt, r: number, color: string): void {
  const teeth = Math.round(r / 2.4);
  g.beginPath();
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const reach = i % 4 < 2 ? r : r * 0.76;
    g.lineTo(c.x + Math.cos(a) * reach, c.y + Math.sin(a) * reach);
  }
  g.closePath();
  enamel(g, color, 2);
  disc(g, c.x, c.y, r * 0.36, CREAM, 1.8);
  disc(g, c.x, c.y, r * 0.12, INK, 0);
}

function spring(g: Ctx, c: Pt, long: number): void {
  let d = `M${c.x} ${c.y - long / 2}`;
  const turns = 6;
  for (let i = 0; i < turns; i++) {
    const y = c.y - long / 2 + (long * i) / turns;
    d += `Q${c.x + 17} ${y + long / turns / 4} ${c.x} ${y + long / turns / 2}Q${c.x - 17} ${y + (long / turns) * 0.75} ${c.x} ${y + long / turns}`;
  }
  line(g, INK, 6, d);
  line(g, '#DDE2EC', 2.8, d);
}

/** Banner piece: the plate's own picture inside a jagged third of it. */
function shred(layer: HTMLCanvasElement, points: Pt[]): Part {
  return {
    points,
    paint: (g) => {
      g.save();
      trace(g, points);
      g.clip();
      lay(g, layer, HALF, TALL);
      g.restore();
      trace(g, points);
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.stroke();
    },
    fling: 0.8,
  };
}

function parts(hit: Pt, power: number, rand: () => number, art?: Art, label?: Label): Part[] {
  const c = p(Math.max(-55, Math.min(55, hit.x)), Math.max(HUB.y - 55, Math.min(HUB.y + 55, hit.y)));
  const face = shatter(ring(HUB.x, HUB.y, DIAL, 26), c, 13 + power * 5, rand, 12).map((s) => ({ points: s.points, edge: '#fff' }));
  const turn = rand();
  const rim = Array.from({ length: 6 }, (_, i) => {
    const a0 = turn + (i / 6) * Math.PI * 2;
    const arc = (r: number) => [0, 0.33, 0.66, 1].map((t) => at(a0 + (t * Math.PI) / 3, r));
    return { points: [...arc(RIM), ...arc(DIAL).reverse()], edge: ORANGE, fling: 0.85 };
  });
  const wheels = [22, 17, 15, 12, 11, 10].map((r, i) => {
    const q = at(rand() * Math.PI * 2, 14 + rand() * 46);
    const color = [YELLOW, ORANGE, '#DDE2EC'][i % 3]!;
    return { points: ring(q.x, q.y, r, 10), paint: (g: Ctx) => gear(g, q, r, color), fling: 1.5 };
  });
  const springs = [62, 50, 56, 40].map((long) => {
    const q = at(rand() * Math.PI * 2, 10 + rand() * 40);
    return {
      points: [p(q.x - 10, q.y - long / 2), p(q.x + 10, q.y - long / 2), p(q.x + 10, q.y + long / 2), p(q.x - 10, q.y + long / 2)],
      paint: (g: Ctx) => spring(g, q, long),
      fling: 1.4,
      spring: true,
    };
  });
  const out: Part[] = [
    ...face,
    ...rim,
    ...wheels,
    ...springs,
    ...BELLS.map((side) => ({ points: bellPoints(side), paint: (g: Ctx) => bell(g, side), fling: 1.7 })),
    { points: bar(p(0, 16), p(0, 70), 24), paint: hammer, fling: 1.5 },
    { points: [p(-68, 38), p(-48, 6), p(48, 6), p(68, 38), p(50, 38), p(30, 18), p(-30, 18), p(-50, 38)], paint: handle, fling: 1.4 },
    ...FEET.map((f) => ({ points: bar(f[0], f[1], 20), paint: (g: Ctx) => foot(g, f) })),
    ...[[HOUR, 50, 9], [MINUTE, 74, 6]].map(([angle, long, wide]) => ({
      points: bar(...hand(angle!, long!), wide! * 2.6),
      paint: (g: Ctx) => drawHand(g, angle!, long!, wide!),
      fling: 1.6,
    })),
  ];
  if (label?.words && art) {
    const { x, y, w, h } = PLATE;
    const a = x + w * (0.3 + rand() * 0.08);
    const b = x + w * (0.62 + rand() * 0.08);
    const layer = art.layers!.banner!;
    out.push(
      shred(layer, [p(x - 2, y - 2), p(a, y - 2), p(a + 9, y + h * 0.4), p(a - 6, y + h + 2), p(x - 2, y + h + 2)]),
      shred(layer, [p(a, y - 2), p(b, y - 2), p(b - 8, y + h * 0.55), p(b + 5, y + h + 2), p(a - 6, y + h + 2), p(a + 9, y + h * 0.4)]),
      shred(layer, [p(b, y - 2), p(x + w + 2, y - 2), p(x + w + 2, y + h + 2), p(b + 5, y + h + 2), p(b - 8, y + h * 0.55)]),
    );
  }
  return out;
}

export const clock: Smashable = {
  kind: 'clock',
  half: HALF,
  tall: TALL,
  outline: ring(HUB.x, HUB.y, RIM, 20),
  paint,
  parts,
  collapse: 300,
  dying,
  crumbs: ['#fff', YELLOW, ORANGE, '#DDE2EC'],
  sound: (sound, power) => sound.play((ac, out) => breakClock(ac, out, power)),
};
