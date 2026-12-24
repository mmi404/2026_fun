/** A painted picture-tube television: the tube implodes, the picture shuts to a dot, the case splits. */
import { BLUE, BLUE_DEEP, CREAM, GREEN, GREEN_DEEP, INK, LIME, ORANGE, PINK, PINK_LIGHT, RED, SKY, YELLOW } from '../art/palette';
import type { Pt } from '../geom';
import { shatter } from '../shatter';
import { breakTv } from '../sounds';
import { letter } from '../words';
import { bar, blossom, box, disc, enamel, fill, leafAt, line, ring, trace, type Ctx } from './brush';
import { lay, sheet, type Art, type Label, type Part, type Smashable } from './types';

const HALF = 150;
const TALL = 272;
const SCREEN = { x: -130, y: 78, w: 196, h: 154 };
const MID = { x: SCREEN.x + SCREEN.w / 2, y: SCREEN.y + SCREEN.h / 2 };
const SOCKET: Pt = { x: -8, y: 60 };
const TIPS: [Pt, Pt][] = [[{ x: -20, y: 58 }, { x: -92, y: 6 }], [{ x: 4, y: 58 }, { x: 70, y: 14 }]];
const KNOBS: Pt[] = [{ x: 107, y: 106 }, { x: 107, y: 150 }];
const LEGS: [Pt, Pt][] = [[{ x: -100, y: 244 }, { x: -122, y: 270 }], [{ x: 100, y: 244 }, { x: 122, y: 270 }]];

const screenPath = (g: Ctx) => {
  g.beginPath();
  g.roundRect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 22);
};

/** A river scene of the kind painted on the backs of rickshaws. */
function scene(g: Ctx): void {
  g.save();
  screenPath(g);
  g.clip();
  const { x, y, w, h } = SCREEN;
  const band = (color: string, top: number, height: number) => {
    g.fillStyle = color;
    g.fillRect(x, top, w, height);
  };
  band('#8FD8F4', y, h);
  band(SKY, y, 30);
  disc(g, -82, 128, 25, ORANGE, 2);
  disc(g, -82, 128, 15, YELLOW, 0);
  fill(g, GREEN, `M${x} 170Q-90 122 -40 158Q10 116 ${x + w} 156V182H${x}Z`, 2);
  fill(g, LIME, `M${x} 180Q-70 154 -20 174Q30 156 ${x + w} 172V190H${x}Z`, 1.6);
  band(BLUE, 182, y + h - 182);
  for (let row = 0; row < 3; row++) for (let at = x + (row % 2) * 14; at < x + w; at += 34) line(g, '#fff', 2, `M${at} ${192 + row * 14}q7 -5 14 0`);
  // a country boat
  fill(g, RED, 'M-118 202Q-80 232 -30 204L-42 221Q-82 236 -106 220Z', 2);
  fill(g, YELLOW, 'M-96 214Q-80 188 -58 214Z', 2);
  // a palm leaning in from the right
  line(g, INK, 10, 'M46 192Q40 150 26 122');
  line(g, '#B4691F', 6, 'M46 192Q40 150 26 122');
  for (const turn of [-2.9, -2.2, -1.4, -0.7, 0.1]) leafAt(g, 26, 122, 36, turn);
  for (const [bx, by] of [[-20, 100], [2, 92], [-44, 92]] as const) line(g, INK, 2, `M${bx - 7} ${by - 3}q4 0 7 5q3 -5 7 -5`);
  g.restore();
}

/** The painter's lettering, on the glass itself: it stays when the picture goes. */
function lettering(g: Ctx, { words, year, font }: Label): void {
  const tall = words ? { x: SCREEN.x + 6, y: 92, w: SCREEN.w - 12, h: 126 } : { x: -108, y: 122, w: 152, h: 72 };
  letter(g, words || year, tall, { font, top: YELLOW, bottom: RED, keyline: '#fff' });
}

/** Cabinet, bezel, speaker and the dark tube; no knobs, aerial or legs, which come off. */
function cabinet(g: Ctx): void {
  box(g, -148, 60, 296, 190, 18, BLUE, 4);
  g.save();
  g.beginPath();
  g.roundRect(-148, 60, 296, 190, 18);
  g.clip();
  g.fillStyle = BLUE_DEEP;
  g.fillRect(72, 60, 76, 190);
  g.restore();
  box(g, -141, 67, 282, 176, 13, 'transparent', 0);
  g.strokeStyle = SKY;
  g.lineWidth = 2;
  g.stroke();
  // hand-painted flowers along the top and bottom rails
  for (let x = -126; x <= 130; x += 32) {
    const top = (x + 126) % 64 === 0;
    leafAt(g, x + 6, 69, 13, 0.25);
    leafAt(g, x - 6, 69, 13, Math.PI - 0.25);
    blossom(g, x, 69, 7.5, top ? PINK : YELLOW, top ? YELLOW : RED);
    blossom(g, x, 241, 6.5, top ? YELLOW : PINK, top ? RED : YELLOW);
  }
  box(g, SCREEN.x - 8, SCREEN.y - 1, SCREEN.w + 16, SCREEN.h + 2, 28, YELLOW, 2.4);
  screenPath(g);
  enamel(g, '#22314F', 3.4);
  g.save();
  screenPath(g);
  g.clip();
  fill(g, '#31456B', `M${SCREEN.x} ${SCREEN.y}h116L${SCREEN.x} ${SCREEN.y + 116}Z`);
  line(g, '#9FC3E8', 5, `M${SCREEN.x + 14} ${SCREEN.y + 46}Q${SCREEN.x + 16} ${SCREEN.y + 16} ${SCREEN.x + 48} ${SCREEN.y + 12}`);
  g.restore();
  // knob seats and the speaker's slats
  for (const k of KNOBS) disc(g, k.x, k.y, 20, CREAM, 2.4);
  for (let y = 180; y <= 222; y += 10.5) box(g, 83, y, 50, 6, 3, INK, 0);
  for (let y = 180; y <= 222; y += 10.5) box(g, 86, y + 1, 44, 2, 1, YELLOW, 0);
}

function knob(g: Ctx, at: Pt, i: number): void {
  disc(g, at.x, at.y, 16, RED, 2.6);
  disc(g, at.x, at.y, 9, ORANGE, 1.6);
  g.save();
  g.translate(at.x, at.y);
  g.rotate(i ? 0.8 : -0.6);
  box(g, -3, -14, 6, 17, 3, CREAM, 1.6);
  g.restore();
}

function aerial(g: Ctx, [from, to]: [Pt, Pt]): void {
  trace(g, bar(from, to, 5));
  enamel(g, '#DDE2EC', 1.8);
  disc(g, to.x, to.y, 6.5, PINK, 2);
}

function leg(g: Ctx, [from, to]: [Pt, Pt]): void {
  const side = Math.sign(to.x);
  trace(g, [{ x: from.x - 12, y: from.y }, { x: from.x + 12, y: from.y }, { x: to.x + side * 2 + 6, y: to.y }, { x: to.x + side * 2 - 6, y: to.y }]);
  enamel(g, ORANGE, 2.6);
}

const dome = (g: Ctx) => {
  g.beginPath();
  g.ellipse(SOCKET.x, SOCKET.y, 26, 14, 0, Math.PI, 0);
  g.closePath();
  enamel(g, YELLOW, 2.6);
};

function fittings(g: Ctx): void {
  TIPS.forEach((t) => aerial(g, t));
  dome(g);
  LEGS.forEach((t) => leg(g, t));
  KNOBS.forEach((k, i) => knob(g, k, i));
}

/** A crack across a rail, from one side to the other. */
const seam = (a: Pt, b: Pt, rand: () => number): Pt[] => {
  const nx = -(b.y - a.y) / Math.hypot(b.x - a.x, b.y - a.y);
  const ny = (b.x - a.x) / Math.hypot(b.x - a.x, b.y - a.y);
  return [0, 0.34, 0.66, 1].map((t, i) => {
    const off = i === 1 ? 5 + rand() * 7 : i === 2 ? -5 - rand() * 7 : 0;
    return { x: a.x + (b.x - a.x) * t + nx * off, y: a.y + (b.y - a.y) * t + ny * off };
  });
};

/** The case comes apart into its rails and sides. */
function planks(rand: () => number): Pt[][] {
  const top = seam({ x: -50 + rand() * 60, y: 60 }, { x: -50 + rand() * 60, y: 78 }, rand);
  const low = seam({ x: -30 + rand() * 60, y: 232 }, { x: -30 + rand() * 60, y: 250 }, rand);
  const left = seam({ x: -148, y: 135 + rand() * 40 }, { x: -130, y: 135 + rand() * 40 }, rand);
  const right = seam({ x: 66, y: 155 + rand() * 30 }, { x: 148, y: 140 + rand() * 30 }, rand);
  const p = (x: number, y: number) => ({ x, y });
  return [
    [p(-148, 78), p(-148, 72), p(-136, 60), ...top, p(-130, 78)],
    [...top, p(136, 60), p(148, 72), p(148, 78), p(66, 78)].reverse(),
    [p(-148, 232), p(-130, 232), ...low, p(-136, 250), p(-148, 238)],
    [...low, p(66, 232), p(148, 232), p(148, 238), p(136, 250)],
    [p(-148, 78), p(-130, 78), ...[...left].reverse(), ],
    [...left, p(-130, 232), p(-148, 232)],
    [p(66, 78), p(148, 78), ...[...right].reverse()],
    [...right, p(148, 232), p(66, 232)],
  ];
}

function paint(scale: number, label: Label): Art {
  const layer = () => sheet(HALF, TALL, scale);
  const picture = layer();
  scene(picture.ctx);
  const words = layer();
  lettering(words.ctx, label);
  const broken = layer();
  cabinet(broken.ctx);
  lay(broken.ctx, words.canvas, HALF, TALL);
  const whole = layer();
  cabinet(whole.ctx);
  lay(whole.ctx, picture.canvas, HALF, TALL);
  lay(whole.ctx, words.canvas, HALF, TALL);
  // the curve of the glass
  line(whole.ctx, 'rgba(255,255,255,.7)', 4, `M${SCREEN.x + 12} ${SCREEN.y + 40}Q${SCREEN.x + 14} ${SCREEN.y + 14} ${SCREEN.x + 44} ${SCREEN.y + 10}`);
  fittings(whole.ctx);
  return { whole: whole.canvas, broken: broken.canvas, layers: { picture: picture.canvas, words: words.canvas } };
}

/** The tube going: the picture is squeezed to a line, the line to a dot, and the dot spits. */
function dying(g: Ctx, art: Art, t: number, gentle: boolean): void {
  lay(g, art.broken, HALF, TALL);
  fittings(g);
  const picture = art.layers!.picture!;
  g.save();
  screenPath(g);
  g.clip();
  if (gentle) {
    g.globalAlpha = 1 - t;
    lay(g, picture, HALF, TALL);
    g.globalAlpha = 1;
  } else if (t < 0.4) {
    const k = (t / 0.4) ** 2;
    g.translate(MID.x, MID.y);
    g.scale(1 + k * 0.05, Math.max(0.02, 1 - k));
    g.translate(-MID.x, -MID.y);
    lay(g, picture, HALF, TALL);
    g.fillStyle = `rgba(255,255,255,${(k * 0.9).toFixed(2)})`;
    g.fillRect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h);
  }
  g.restore();
  lay(g, art.layers!.words!, HALF, TALL);
  if (!gentle && t >= 0.4) {
    // the line, then the dot, over everything on the glass
    const k = Math.min(1, (t - 0.4) / 0.3);
    const wide = 14 + (SCREEN.w - 24) * (1 - k) ** 2;
    const high = 8 + 12 * k;
    for (const [color, grow] of [[INK, 16], [SKY, 11], ['#fff', 0]] as const) {
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(MID.x, MID.y, (wide + grow) / 2, (high + grow) / 2, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (gentle || t < 0.66) return;
  // the spark: a jagged painted flash, growing
  const k = (t - 0.66) / 0.34;
  const reach = 22 + 56 * k;
  for (const [color, size] of [[INK, 1.14], [SKY, 1], ['#fff', 0.56]] as const) {
    g.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.2;
      const r = reach * size * (i % 2 ? 0.3 : i % 4 ? 0.7 : 1);
      g.lineTo(MID.x + Math.cos(a) * r, MID.y + Math.sin(a) * r);
    }
    g.closePath();
    g.fillStyle = color;
    g.fill();
  }
}

function parts(hit: Pt, power: number, rand: () => number): Part[] {
  const glass = [
    { x: SCREEN.x, y: SCREEN.y },
    { x: SCREEN.x + SCREEN.w, y: SCREEN.y },
    { x: SCREEN.x + SCREEN.w, y: SCREEN.y + SCREEN.h },
    { x: SCREEN.x, y: SCREEN.y + SCREEN.h },
  ];
  const at = {
    x: Math.max(SCREEN.x + 20, Math.min(SCREEN.x + SCREEN.w - 20, hit.x)),
    y: Math.max(SCREEN.y + 20, Math.min(SCREEN.y + SCREEN.h - 20, hit.y)),
  };
  return [
    ...shatter(glass, at, 17 + power * 7, rand, 16).map((p) => ({ points: p.points, edge: '#CFE8FF' })),
    ...planks(rand).map((points) => ({ points, edge: '#E3A24B', fling: 0.75 })),
    ...KNOBS.map((k, i) => ({ points: ring(k.x, k.y, 17), paint: (g: Ctx) => knob(g, k, i), fling: 1.5 })),
    ...TIPS.map((t) => ({ points: bar(t[0], t[1], 12), paint: (g: Ctx) => aerial(g, t), fling: 1.3 })),
    ...LEGS.map((t) => ({
      points: [{ x: t[0].x - 13, y: 244 }, { x: t[0].x + 13, y: 244 }, { x: t[1].x + 9, y: 272 }, { x: t[1].x - 9, y: 272 }],
      paint: (g: Ctx) => leg(g, t),
    })),
    { points: ring(SOCKET.x, SOCKET.y - 7, 24, 8).map((q) => ({ x: q.x, y: Math.min(q.y, SOCKET.y) })), paint: dome, fling: 1.2 },
  ];
}

const p = (x: number, y: number): Pt => ({ x, y });

export const tv: Smashable = {
  kind: 'tv',
  half: HALF,
  tall: TALL,
  outline: [p(-148, 60), p(148, 60), p(148, 250), p(-148, 250)],
  paint,
  parts,
  collapse: 540,
  dying,
  crumbs: ['#fff', '#8FD8F4', YELLOW, '#CFE8FF', GREEN_DEEP, PINK_LIGHT],
  smoke: true,
  sound: (sound, power) => sound.play((ac, out) => breakTv(ac, out, power)),
};
