/**
 * The eight shells. Each is our own drawing: a list of flat carved shapes, plus the little
 * cross-section of the casing that a catalogue would print beside it.
 */
import { seededRandom } from '../../../../shared/random';
import type { Ink } from '../palette';
import type { ShellKey } from '../strings';
import { dot, drop, leaf, type Mark, nick, type Point, polar, type Rand, ribbon } from './geometry';

const TAU = Math.PI * 2;
const ORANGE: Ink = 0;
const VERMILION: Ink = 1;
const GREEN: Ink = 2;
const GOLD: Ink = 3;

type Layer = Mark['layer'];

export interface Design {
  marks: Mark[];
  /** Cross-section of the casing: rings of stars as [radius 0..1, how many, ink]. */
  section: [number, number, Ink][];
  /** Where the dotted rising line stops, in shell units below the burst point. */
  riseTo: number;
}

type Build = (add: (ink: Ink, layer: Layer, pts: Point[], cut?: boolean) => void, rand: Rand) => Omit<Design, 'marks'>;

const chrysanthemum: Build = (add, rand) => {
  const petal = (a: number, from: number, to: number, width: number, ink: Ink, layer: Layer) => {
    const [x, y] = polar(a, from);
    add(ink, layer, drop(x, y, a, to - from, width));
    // the carver's slit down each petal
    const [cx, cy] = polar(a, from + (to - from) * 0.42);
    add(ink, layer, drop(cx, cy, a, (to - from) * 0.42, width * 0.2), true);
  };
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU + (rand() - 0.5) * 0.02;
    petal(a, 0.62, i % 2 ? 0.93 : 1, 0.105, VERMILION, 2);
    add(GOLD, 2, dot(...polar(a + TAU / 72, 0.98), 0.02, 8));
  }
  for (let i = 0; i < 26; i++) petal((i / 26) * TAU + 0.05, 0.33, 0.66, 0.11, ORANGE, 1);
  for (let i = 0; i < 16; i++) petal((i / 16) * TAU, 0.12, 0.34, 0.1, GOLD, 0);
  for (let i = 0; i < 8; i++) add(GREEN, 0, drop(0, 0, (i / 8) * TAU + 0.2, 0.13, 0.075));
  add(VERMILION, 0, dot(0, 0, 0.035));
  return { section: [[0.82, 16, VERMILION], [0.55, 11, ORANGE], [0.29, 6, GOLD], [0, 1, GREEN]], riseTo: 1.06 };
};

const willow: Build = (add, rand) => {
  const lift = -0.2;
  const bough = (a: number, reach: number, ink: Ink, tip: Ink, layer: Layer) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const from: Point = [c * 0.05, lift + s * 0.05];
    const over: Point = [c * reach * 0.95, lift + s * reach * 0.95 - 0.34];
    const end: Point = [c * reach * 0.98 + (rand() - 0.5) * 0.06, lift + s * reach * 0.34 + 0.34 + reach * 0.4 + rand() * 0.14];
    add(ink, layer, ribbon(from, over, end, 0.008, 0.052, 22));
    add(tip, layer, drop(end[0], end[1] - 0.04, Math.PI / 2 + (rand() - 0.5) * 0.25, 0.15, 0.08));
  };
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + 0.07 + (rand() - 0.5) * 0.08;
    bough(a, 0.8 + rand() * 0.2, i % 2 ? GOLD : ORANGE, i % 2 ? ORANGE : GREEN, 2);
  }
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU + 0.3;
    bough(a, 0.44 + rand() * 0.1, VERMILION, GOLD, 1);
  }
  for (let i = 0; i < 10; i++) add(GOLD, 0, drop(0, lift, (i / 10) * TAU, 0.15, 0.06));
  add(VERMILION, 0, dot(0, lift, 0.04));
  return { section: [[0.82, 14, GOLD], [0.5, 9, ORANGE], [0.2, 4, VERMILION]], riseTo: 0.45 };
};

const ring: Build = (add) => {
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU - Math.PI / 2;
    const [x, y] = polar(a, 0.87);
    add(VERMILION, 2, dot(x, y, 0.092));
    // a crescent carved out of each bead, all lit from the same side
    add(VERMILION, 2, ribbon([x - 0.05, y + 0.005], [x - 0.052, y - 0.052], [x + 0.005, y - 0.05], 0.018, 0.018, 8), true);
    add(ORANGE, 1, drop(...polar(a, 0.56), a, 0.19, 0.05));
    add(GOLD, 2, dot(...polar(a + TAU / 48, 0.87), 0.03, 10));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    add(GREEN, 0, drop(0, 0, a, 0.27, 0.19));
    add(GREEN, 0, drop(...polar(a, 0.07), a, 0.14, 0.035), true);
    add(GOLD, 0, dot(...polar(a + TAU / 12, 0.2), 0.028, 10));
  }
  add(GOLD, 0, dot(0, 0, 0.065));
  return { section: [[0.8, 18, VERMILION], [0.26, 5, GREEN], [0, 1, GOLD]], riseTo: 1.02 };
};

const twins: Build = (add) => {
  const hoop = (cx: number, ink: Ink, inner: Ink) => {
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU + (cx > 0 ? TAU / 60 : 0);
      const [dx, dy] = polar(a, 0.57);
      if (i % 2) add(ink, 2, dot(cx + dx, dy, 0.043, 12));
      else add(ink, 2, leaf(cx + dx, dy, a + Math.PI / 2, 0.17, 0.11));
      add(inner, 1, dot(cx + Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.016, 8));
    }
  };
  hoop(-0.4, VERMILION, ORANGE);
  hoop(0.4, GREEN, ORANGE);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU - Math.PI / 2;
    add(GOLD, 0, drop(0, 0, a, i % 2 ? 0.13 : 0.24, i % 2 ? 0.05 : 0.075));
  }
  add(ORANGE, 0, dot(0, 0, 0.048));
  return { section: [[0.78, 15, VERMILION], [0.5, 10, GREEN], [0.18, 4, GOLD]], riseTo: 0.62 };
};

const leaves: Build = (add, rand) => {
  const placed: Point[] = [];
  const inks = [ORANGE, VERMILION, ORANGE, GREEN, VERMILION, GOLD];
  for (let i = 0; i < 30; i++) {
    // best of several throws, so leaves scatter without clumping
    let best: Point = [0, 0];
    let room = -1;
    for (let k = 0; k < 14; k++) {
      const [x, y] = polar(rand() * TAU, Math.sqrt(rand()));
      const p: Point = [x * 0.96, y * 0.92 + 0.02];
      const near = Math.min(9, ...placed.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])));
      if (near > room) {
        room = near;
        best = p;
      }
    }
    placed.push(best);
    const [x, y] = best;
    const size = 0.19 + (y + 1) * 0.055 + rand() * 0.04;
    const a = (rand() - 0.5) * 2.4 + (i % 2 ? 0 : Math.PI);
    const ink = inks[i % inks.length]!;
    const layer: Layer = y < -0.25 ? 0 : y < 0.3 ? 1 : 2;
    add(ink, layer, leaf(x, y, a, size, size * 0.52, 12));
    const [mx, my] = polar(a, size * 0.56);
    add(ink, layer, ribbon([x - mx * 0.8, y - my * 0.8], [x + my * 0.08, y - mx * 0.08], [x + mx * 0.7, y + my * 0.7], 0.014, 0.004), true);
    add(ink, layer, ribbon([x - mx * 0.75, y - my * 0.75], [x - mx, y - my], [x - mx * 1.25, y - my * 1.1], 0.012, 0.01, 6));
  }
  // small far ones between them
  for (let i = 0; i < 16; i++) {
    const [x, y] = polar(rand() * TAU, 0.2 + rand() * 0.85);
    add(i % 2 ? GOLD : ORANGE, 2, leaf(x, y, rand() * TAU, 0.085, 0.045, 7));
  }
  return { section: [[0.78, 9, ORANGE], [0.5, 7, VERMILION], [0.22, 4, GREEN]], riseTo: 0.9 };
};

const comet: Build = (add) => {
  const inks = [VERMILION, ORANGE, GREEN, VERMILION, GREEN, ORANGE, VERMILION];
  const heads: Point[] = [[-0.88, 0.12], [-0.72, -0.43], [-0.38, -0.76], [0, -0.92], [0.38, -0.76], [0.72, -0.43], [0.88, 0.12]];
  heads.forEach(([x, y], i) => {
    const ink = inks[i]!;
    const layer = (Math.abs(i - 3) === 0 ? 0 : Math.abs(i - 3) === 1 ? 1 : 2) as Layer;
    const from: Point = [x * 0.07, 0.5];
    const bend: Point = [x * 0.3, y - 0.22 - Math.abs(x) * 0.18];
    add(ink, layer, ribbon(from, bend, [x, y], 0.002, 0.17, 24));
    // the dry-brush streaks in the tail
    for (const side of [-0.042, 0.042]) {
      add(ink, layer, ribbon([from[0], 0.36], [bend[0] + side * 0.6, bend[1] + 0.03], [x + side, y + 0.02], 0.001, 0.015, 24), true);
    }
    add(GOLD, layer, ribbon([from[0], 0.42], bend, [x, y], 0.001, 0.03, 24));
    // a burning head: a hard disc with four thin points of light printed round it
    add(ink, layer, dot(x, y, 0.092, 22));
    for (let k = 0; k < 4; k++) {
      const [dx, dy] = polar((k / 4) * TAU, 0.046);
      add(ink, layer, leaf(x + dx, y + dy, (k / 4) * TAU, 0.095, 0.03, 6), true);
    }
    add(GOLD, layer, dot(x, y, 0.036, 14));
  });
  for (let i = 0; i < 9; i++) add(ORANGE, 0, drop(0, 0.5, Math.PI / 2 + (i - 4) * 0.27, 0.2 - Math.abs(i - 4) * 0.018, 0.04));
  return { section: [[0.62, 7, VERMILION], [0.3, 4, GOLD], [0, 1, ORANGE]], riseTo: 0.75 };
};

const seeds: Build = (add, rand) => {
  const inks = [VERMILION, GREEN, ORANGE, GOLD];
  const clock = (x: number, y: number, size: number, ink: Ink, layer: Layer) => {
    const turn = rand() * TAU;
    const rays = 13;
    for (let i = 0; i < rays; i++) {
      const a = turn + (i / rays) * TAU;
      const reach = size * (i % 2 ? 0.72 : 1);
      const tip: Point = [x + Math.cos(a) * reach, y + Math.sin(a) * reach];
      add(ink, layer, ribbon([x, y], [(x + tip[0]) / 2, (y + tip[1]) / 2], tip, 0.012, 0.01, 4));
      add(ink, layer, i % 2 ? dot(...tip, 0.019, 8) : leaf(tip[0], tip[1], a, 0.07, 0.04, 6));
    }
    add(ink === GOLD ? ORANGE : GOLD, layer, dot(x, y, size * 0.2, 12));
  };
  clock(0, 0, 0.26, VERMILION, 0);
  for (let i = 0; i < 5; i++) clock(...polar((i / 5) * TAU - 1.2, 0.47), 0.2, inks[(i + 1) % 4]!, 1);
  for (let i = 0; i < 9; i++) clock(...polar((i / 9) * TAU - 1.55, 0.85), 0.165, inks[(i + 2) % 4]!, 2);
  for (let i = 0; i < 40; i++) add(ORANGE, 2, dot(...polar(rand() * TAU, 0.3 + rand() * 0.8), 0.009, 6));
  return { section: [[0.72, 8, GREEN], [0.4, 6, VERMILION], [0, 1, ORANGE]], riseTo: 1.04 };
};

const lantern: Build = (add, rand) => {
  // the parasol, in gores
  const top: Point = [0, -0.98];
  const rim = (t: number): Point => [-0.72 + t * 1.44, -0.52 - Math.sin(Math.PI * t) * 0.07];
  const gores = 6;
  for (let i = 0; i < gores; i++) {
    const a = rim(i / gores);
    const b = rim((i + 1) / gores);
    const side = (p: Point): Point[] =>
      Array.from({ length: 11 }, (_, k) => {
        const t = k / 10;
        // a quarter round from the crown down to the rim
        return [p[0] * Math.sin((t * Math.PI) / 2), top[1] + (p[1] - top[1]) * (1 - Math.cos((t * Math.PI) / 2))];
      });
    const scallop: Point[] = Array.from({ length: 7 }, (_, k) => {
      const t = k / 6;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * 0.085];
    });
    const ink = i % 2 ? GOLD : VERMILION;
    add(ink, 0, [...side(a), ...scallop, ...side(b).reverse()]);
    add(GREEN, 0, ribbon(a, [a[0] * 0.55, -0.24], [a[0] * 0.18, -0.04], 0.012, 0.012));
  }
  add(GREEN, 0, ribbon(rim(1), [0.4, -0.24], [0.13, -0.04], 0.012, 0.012));
  add(VERMILION, 0, dot(0, -1.02, 0.045));
  // the lantern itself
  const half = (t: number) => 0.21 + Math.sin(Math.PI * t) * 0.17;
  const at = (t: number) => 0.03 + t * 0.64;
  const barrel = (s: 1 | -1): Point[] => Array.from({ length: 17 }, (_, i) => [s * half(i / 16), at(i / 16)]);
  add(ORANGE, 1, [...barrel(1), ...barrel(-1).reverse()]);
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    add(ORANGE, 1, ribbon([-half(t), at(t)], [0, at(t) + 0.045], [half(t), at(t)], 0.013, 0.013), true);
  }
  add(VERMILION, 1, dot(0, at(0.52), 0.15, 26));
  for (let i = 0; i < 8; i++) add(GOLD, 1, drop(0, at(0.52), (i / 8) * TAU, 0.12, 0.055));
  add(VERMILION, 1, dot(0, at(0.52), 0.027));
  for (const y of [at(0) - 0.05, at(1) - 0.01]) add(GREEN, 1, [[-0.23, y], [0.23, y], [0.21, y + 0.07], [-0.21, y + 0.07]]);
  // tassel
  add(GREEN, 2, dot(0, 0.78, 0.04));
  for (let i = -3; i <= 3; i++) add(VERMILION, 2, ribbon([0, 0.79], [i * 0.02, 0.88], [i * 0.047, 1.02], 0.02, 0.008));
  // paper slips let go with it
  const slips: Point[] = [[-0.86, -0.14], [-0.62, 0.3], [-0.84, 0.66], [-0.55, 0.94], [0.84, -0.2], [0.6, 0.24], [0.9, 0.55], [0.55, 0.85]];
  slips.forEach(([x, y], i) => add([VERMILION, GOLD, GREEN, ORANGE][i % 4]!, 2, leaf(x, y, rand() * TAU, 0.14, 0.07, 6)));
  return { section: [[0.74, 6, GOLD], [0.4, 4, VERMILION], [0, 1, GREEN]], riseTo: 1.1 };
};

const BUILDERS: Record<ShellKey, Build> = { chrysanthemum, willow, ring, twins, leaves, comet, seeds, lantern };
const SEEDS: Record<ShellKey, number> = {
  chrysanthemum: 3,
  willow: 8,
  ring: 1,
  twins: 2,
  leaves: 21,
  comet: 5,
  seeds: 13,
  lantern: 4,
};

const cache = new Map<ShellKey, Design>();

export function design(key: ShellKey): Design {
  let found = cache.get(key);
  if (!found) {
    const rand = seededRandom(SEEDS[key]);
    const marks: Mark[] = [];
    const rest = BUILDERS[key]((ink, layer, pts, cut) => marks.push({ ink, layer, pts: nick(pts, rand, 0.004), cut }), rand);
    cache.set(key, (found = { marks, ...rest }));
  }
  return found;
}
