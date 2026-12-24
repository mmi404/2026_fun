/**
 * A very small world for falling glass: gravity, spin, a floor, two walls, and a height map
 * that stands in for the pile, so shards rest on each other without ever jostling.
 * Lengths are CSS pixels, time is seconds. Same input, same result.
 */
import { area, centroid, type Pt } from './geom';

export interface Body {
  /** corners around the centre of mass, at angle 0 */
  shape: Pt[];
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  mass: number;
  inertia: number;
  state: 'flying' | 'settling' | 'resting';
  /** seconds spent settling */
  eased: number;
  /** the angle it will lie at */
  lie: number;
  /** how far off flat it will be left leaning, radians */
  tilt: number;
}

export interface World {
  bodies: Body[];
  left: number;
  right: number;
  top: number;
  floor: number;
  gravity: number;
  age: number;
  heap: Float32Array;
  /** speeds of floor strikes during the last advance, for sound */
  knocks: number[];
  /** time not yet simulated */
  owed: number;
}

export const STEP = 1 / 120;
/** Everything lies still by this many seconds after the break. */
export const SETTLE_BY = 2.5;
const EASE = 0.22;
const COLUMN = 6;
const HEAP_MOST = 46;
const BOUNCE = 0.34;
const GRIP = 0.6;

export function createWorld(bounds: { left: number; right: number; top: number; floor: number }, gravity = 2200): World {
  return {
    ...bounds,
    bodies: [],
    gravity,
    age: 0,
    owed: 0,
    knocks: [],
    heap: new Float32Array(Math.ceil((bounds.right - bounds.left) / COLUMN) + 1),
  };
}

/** A body from a polygon given in world coordinates. */
export function makeBody(points: Pt[], vx = 0, vy = 0, spin = 0): Body {
  const mid = centroid(points);
  const shape = points.map((q) => ({ x: q.x - mid.x, y: q.y - mid.y }));
  const mass = Math.max(area(points), 4);
  const inertia = Math.max((mass * shape.reduce((s, q) => s + q.x * q.x + q.y * q.y, 0)) / (shape.length * 2), 8);
  return { shape, x: mid.x, y: mid.y, angle: 0, vx, vy, spin, mass, inertia, state: 'flying', eased: 0, lie: 0, tilt: 0 };
}

export function corners(body: Body): Pt[] {
  const cos = Math.cos(body.angle);
  const sin = Math.sin(body.angle);
  return body.shape.map((q) => ({ x: body.x + q.x * cos - q.y * sin, y: body.y + q.x * sin + q.y * cos }));
}

export function ground(world: World, x: number): number {
  const i = Math.max(0, Math.min(world.heap.length - 1, Math.floor((x - world.left) / COLUMN)));
  return world.floor - world.heap[i]!;
}

/** The turn, nearest to now, that lays one of the longer edges flat with the body above it. */
function flattest(body: Body): number {
  const { shape } = body;
  const edges = shape.map((a, i) => {
    const b = shape[(i + 1) % shape.length]!;
    return { a, b, length: Math.hypot(b.x - a.x, b.y - a.y) };
  });
  const longest = Math.max(...edges.map((e) => e.length));
  let best = body.angle;
  let least = Infinity;
  for (const { a, b, length } of edges) {
    if (length < longest * 0.6) continue;
    // the edge's outward side must point down (+y)
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    let nx = -(b.y - a.y);
    let ny = b.x - a.x;
    if (nx * mx + ny * my < 0) [nx, ny] = [-nx, -ny];
    const want = Math.PI / 2 - Math.atan2(ny, nx);
    const delta = Math.atan2(Math.sin(want - body.angle), Math.cos(want - body.angle));
    if (Math.abs(delta) < least) {
      least = Math.abs(delta);
      best = body.angle + delta;
    }
  }
  return best;
}

/** Where the centre must be for the lowest corner to touch the ground, corners kept between the walls. */
function seat(world: World, body: Body): number {
  let points = corners(body);
  const xs = points.map((q) => q.x);
  const over = Math.max(0, world.left - Math.min(...xs)) - Math.max(0, Math.max(...xs) - world.right);
  if (over) {
    body.x += over;
    points = corners(body);
  }
  return Math.min(...points.map((q) => ground(world, q.x) - (q.y - body.y)));
}

function startSettling(body: Body): void {
  body.state = 'settling';
  body.eased = 0;
  body.lie = flattest(body) + body.tilt;
}

function rest(world: World, body: Body): void {
  body.angle = body.lie;
  body.y = seat(world, body);
  body.state = 'resting';
  body.vx = body.vy = body.spin = 0;
  const xs = corners(body).map((q) => q.x);
  const thick = Math.min(5.5, Math.sqrt(body.mass) * 0.14);
  const from = Math.max(0, Math.floor((Math.min(...xs) - world.left) / COLUMN));
  const to = Math.min(world.heap.length - 1, Math.floor((Math.max(...xs) - world.left) / COLUMN));
  for (let i = from; i <= to; i++) world.heap[i] = Math.min(HEAP_MOST, world.heap[i]! + thick);
}

function fly(world: World, body: Body): void {
  body.vy += world.gravity * STEP;
  body.x += body.vx * STEP;
  body.y += body.vy * STEP;
  body.angle += body.spin * STEP;

  let points = corners(body);
  const xs = points.map((q) => q.x);
  const min = Math.min(...xs);
  const max = Math.max(...xs);
  if (min < world.left) {
    body.x += world.left - min;
    body.vx = Math.abs(body.vx) * 0.4;
    body.spin *= 0.7;
  } else if (max > world.right) {
    body.x -= max - world.right;
    body.vx = -Math.abs(body.vx) * 0.4;
    body.spin *= 0.7;
  }
  const high = Math.min(...points.map((q) => q.y));
  if (high < world.top) {
    body.y += world.top - high;
    body.vy = Math.abs(body.vy) * 0.2;
  }

  points = corners(body);
  let deep = 0;
  let touch: Pt | undefined;
  for (const q of points) {
    const under = q.y - ground(world, q.x);
    if (under > deep) {
      deep = under;
      touch = q;
    }
  }
  if (!touch) return;
  body.y -= deep;
  const rx = touch.x - body.x;
  const ry = touch.y - deep - body.y;
  const falling = body.vy + body.spin * rx;
  if (falling > 0) {
    // one impulse at the corner that struck: up, then friction along the floor
    const lift = (-(1 + BOUNCE) * falling) / (1 / body.mass + (rx * rx) / body.inertia);
    body.vy += lift / body.mass;
    body.spin += (rx * lift) / body.inertia;
    const sliding = body.vx - body.spin * ry;
    const limit = GRIP * Math.abs(lift);
    const drag = Math.max(-limit, Math.min(limit, -sliding / (1 / body.mass + (ry * ry) / body.inertia)));
    body.vx += drag / body.mass;
    body.spin -= (ry * drag) / body.inertia;
    body.spin *= 0.86;
    if (falling > 220) world.knocks.push(falling);
  }
  if (Math.abs(body.vy) < 130 && Math.abs(body.vx) < 70) startSettling(body);
}

function step(world: World): void {
  world.age += STEP;
  for (const body of world.bodies) {
    if (body.state === 'resting') continue;
    if (body.state === 'flying') {
      if (world.age >= SETTLE_BY - EASE - 0.05) startSettling(body);
      else {
        fly(world, body);
        continue;
      }
    }
    body.eased += STEP;
    const pull = Math.min(1, STEP / Math.max(STEP, EASE - body.eased));
    body.angle += (body.lie - body.angle) * pull;
    body.vx *= 0.9;
    body.x += body.vx * STEP;
    // eases down onto its resting place, but is never let through the floor
    const down = seat(world, body);
    body.y = Math.min(down, body.y + (down - body.y) * pull);
    if (body.eased >= EASE) rest(world, body);
  }
}

/** Advances by real time in fixed steps. Returns true while anything still moves. */
export function advance(world: World, seconds: number): boolean {
  world.knocks.length = 0;
  world.owed = Math.min(world.owed + seconds, 0.1);
  while (world.owed >= STEP - 1e-9) {
    world.owed -= STEP;
    step(world);
  }
  return world.bodies.some((b) => b.state !== 'resting');
}
