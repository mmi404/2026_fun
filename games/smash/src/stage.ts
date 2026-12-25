/** The object on its ledge: holding, the blow, the falling pieces, the replay and the sweeping up. */
import { INK, ORANGE, PINK, RED, YELLOW } from './art/palette';
import { burst } from './burst';
import { inside, type Pt } from './geom';
import type { Layout } from './layout';
import { trace } from './objects/brush';
import { OBJECTS } from './objects';
import { lay, MARGIN, type Art, type Kind, type Label, type Part, type Smashable } from './objects/types';
import { advance, createWorld, ground, type Body, type World } from './physics';
import type { Sound } from '../../../shared/sound';
import { boom, clink, prepare, strain, swish, whoosh } from './sounds';
import { after, falling, paintTool, raised, SWING, type Pose, type Sprite as ToolArt, type Tool } from './tools';

export type State = 'ready' | 'charging' | 'swinging' | 'impact' | 'falling' | 'settled' | 'sweeping';

const FULL_CHARGE = 900;
const SWEEP = 620;
const ARRIVE = 420;
/** how fast the replay runs */
const SLOW = 0.3;

export interface Sprite {
  canvas: HTMLCanvasElement;
  /** where the centre of mass sits inside it, in the units it was asked for */
  ox: number;
  oy: number;
}

interface Shard {
  body: Body;
  sprite: Sprite;
  spring: boolean;
  swept: number;
}

interface Glint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  turn: number;
  size: number;
  color: string;
  still: boolean;
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  r: number;
}

/** What was last broken, enough to picture it or break it again. */
export interface Shot {
  kind: Kind;
  label: Label;
  parts: Part[];
  hit: Pt;
}

/**
 * The picture of one piece, `scale` canvas pixels per object unit. A loose part draws itself;
 * anything else is cut from the object, so paint and lettering stay where they were.
 */
export function cutPart(object: Smashable, art: Art, part: Part, centre: Pt, scale: number, heavy = 1): Sprite {
  const pad = part.paint ? (part.spring ? 16 : 9) : 3;
  const xs = part.points.map((q) => q.x);
  const ys = part.points.map((q) => q.y);
  const x0 = Math.min(...xs) - pad;
  const y0 = Math.min(...ys) - pad;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((Math.max(...xs) - x0 + pad) * scale);
  canvas.height = Math.ceil((Math.max(...ys) - y0 + pad) * scale);
  const g = canvas.getContext('2d')!;
  g.scale(scale, scale);
  g.translate(-x0, -y0);
  g.lineJoin = g.lineCap = 'round';
  if (part.paint) part.paint(g);
  else {
    g.save();
    trace(g, part.points);
    g.clip();
    lay(g, art.broken, object.half, object.tall);
    // the thickness of the material shows along the break
    g.strokeStyle = part.edge ?? '#fff';
    g.lineWidth = 3.8 * heavy;
    g.stroke();
    g.restore();
    // only the parts of the break that have paint on them are inked
    g.globalCompositeOperation = 'source-atop';
    trace(g, part.points);
    g.strokeStyle = INK;
    g.lineWidth = 3.4 * heavy;
    g.stroke();
  }
  return { canvas, ox: centre.x - x0, oy: centre.y - y0 };
}

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** shaken on impact */
  kick: HTMLElement;
  sound: Sound;
  rand: () => number;
  still: () => boolean;
  onState: (state: State) => void;
  /** a real blow, not a replay */
  onSmash?: (shot: Shot) => void;
  /** frames are driven by hand, for filmstrips */
  manual?: boolean;
}

export function createStage(opts: StageOptions) {
  const { canvas, kick, sound, rand } = opts;
  const ctx = canvas.getContext('2d')!;
  let l: Layout;
  let dpr = 1;
  let object: Smashable = OBJECTS.bottle;
  let label: Label = { words: '', year: '', font: 'cursive' };
  let art: Art;
  let state: State = 'ready';
  /** ms in the present state */
  let time = 0;
  let arriving = ARRIVE;
  let charge = 0;
  let power = 0;
  let aim: Pt = { x: 0, y: 190 };
  let shot: Shot | undefined;
  let world: World | undefined;
  let shards: Shard[] = [];
  let glints: Glint[] = [];
  let puffs: Puff[] = [];
  /** the first moment of the fall, kept for the replay */
  let kept: { bodies: Body[]; glints: Glint[] } | undefined;
  let slow = false;
  let next: Kind | undefined;
  let quake = 0;
  let stopStrain: (() => void) | undefined;
  let stopBoom: (() => void) | undefined;
  let tool: Tool = 'hammer';
  let toolArt: ToolArt | undefined;
  /** what is lettered on the stamp */
  let verdict = '';
  /** ms since the blow, while the tool is still on screen */
  let struck = 0;
  let lastClink = 0;
  let frame = 0;
  let last = 0;

  /** CSS pixels per object unit */
  const unit = () => Math.min(l.bottle.h / object.tall, (l.w - 2 * l.edge - 6) / (2 * object.half));
  const top = () => l.bottle.base - object.tall * unit();
  const place = (q: Pt): Pt => ({ x: l.bottle.cx + q.x * unit(), y: top() + q.y * unit() });
  const freeze = () => (opts.still() ? 0 : 80 + 45 * power);
  const toolScale = () => l.w / 360;

  function enter(to: State): void {
    state = to;
    time = 0;
    opts.onState(to);
    wake();
  }

  function repaint(): void {
    art = object.paint(unit() * dpr, label);
    toolArt = paintTool(tool, toolScale() * dpr, verdict, label.font);
    // the noise takes a phone a moment to work out, so it is made while nothing moves
    setTimeout(() => sound.muted || prepare(object.kind, tool), 250);
  }

  function setTool(next: Tool, word: string): void {
    tool = next;
    verdict = word;
    if (l) repaint();
  }

  function crash(): void {
    const blow = { kind: object.kind, tool, power, speed: slow ? SLOW : 1 };
    stopBoom?.();
    sound.play((ac, out) => (stopBoom = boom(ac, out, blow)));
  }

  function resize(to: Layout): void {
    const moved = l ? { x: to.bottle.cx - l.bottle.cx, y: to.floorY - l.floorY, w: to.w - l.w } : undefined;
    l = to;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(l.w * dpr);
    canvas.height = Math.round(l.h * dpr);
    repaint();
    if (moved?.w) reset();
    else if (moved && world) {
      world.floor = l.floorY;
      for (const s of shards) s.body.y += moved.y;
    }
    draw();
  }

  function clear(): void {
    world = undefined;
    shards = [];
    glints = [];
    puffs = [];
    charge = 0;
    quake = 0;
    slow = false;
    kick.style.transform = kick.style.boxShadow = '';
  }

  function reset(): void {
    clear();
    shot = undefined;
    kept = undefined;
    arriving = 0;
    if (next) {
      object = OBJECTS[next];
      next = undefined;
    }
    if (l) repaint();
    enter('ready');
  }

  /** A new object or new words. With wreckage on the floor, it is swept away first. */
  function set(kind: Kind, words: Label): void {
    const changed = kind !== (next ?? object.kind) || words.words !== label.words || words.year !== label.year || words.font !== label.font;
    const newThing = kind !== object.kind || words.words !== label.words;
    label = words;
    if (state === 'ready' || state === 'charging') {
      if (state === 'charging') cancel();
      object = OBJECTS[kind];
      next = undefined;
      if (changed && newThing) arriving = 0;
      if (l) {
        repaint();
        draw();
        wake();
      }
    } else if (changed && newThing) {
      next = kind;
      if (state !== 'sweeping') sweep();
    } else if (changed && l) repaint();
  }

  /** `at` is where the player touched, in canvas CSS pixels. */
  function press(at?: Pt): void {
    if (state !== 'ready') return;
    const s = unit();
    const touched = tool === 'hammer' && at && { x: (at.x - l.bottle.cx) / s, y: (at.y - top()) / s };
    aim =
      touched && inside(touched, object.outline)
        ? touched
        : tool === 'stamp'
          ? // the stamp comes straight down on it
            { x: (rand() - 0.5) * 0.1 * object.half, y: object.tall * 0.34 }
          : { x: (rand() - 0.5) * object.half, y: object.tall * (0.5 + rand() * 0.25) };
    arriving = ARRIVE;
    sound.unlock();
    sound.play((ac, out) => (stopStrain = strain(ac, out)));
    enter('charging');
  }

  function hush(): void {
    stopStrain?.();
    stopStrain = undefined;
  }

  function cancel(): void {
    if (state !== 'charging') return;
    hush();
    charge = 0;
    enter('ready');
  }

  function jolt(): void {
    if (opts.still()) return;
    quake = 1;
  }

  function release(): void {
    if (state !== 'charging') return;
    hush();
    charge = Math.min(1, time / FULL_CHARGE);
    power = 0.3 + 0.7 * charge;
    // phones allow sound only from here, when the finger lifts
    sound.unlock();
    if (opts.still()) return strike();
    sound.play(whoosh);
    enter('swinging');
  }

  /** The tool has arrived. */
  function strike(): void {
    struck = 0;
    if (slow) {
      enter('impact');
      crash();
      jolt();
      return;
    }
    shot = { kind: object.kind, label, hit: aim, parts: object.parts(aim, power, rand, art, label) };
    kept = undefined;
    enter('impact');
    crash();
    jolt();
    if (!opts.still()) navigator.vibrate?.([Math.round(45 + 75 * power), 25, 35, 45, 18]);
    opts.onSmash?.(shot);
    draw();
  }

  function explode(): void {
    const gentle = opts.still();
    world = createWorld(
      { left: l.field.x0 + 2, right: l.field.x1 - 2, top: 4, floor: l.floorY + 2 },
      gentle ? 600 : 2400,
    );
    const { parts } = shot!;
    const s = unit();
    const bodies = burst(
      parts.map((part) => ({ points: part.points })),
      place,
      aim,
      power,
      rand,
      gentle,
    );
    bodies.forEach((body, i) => {
      const fling = parts[i]!.fling ?? 1;
      if (gentle || fling === 1) return;
      body.vx *= fling;
      body.vy = body.vy * fling - (fling > 1 ? 120 * power : 0);
    });
    world.bodies = bodies;
    shards = bodies.map((body, i) => {
      const part = parts[i]!;
      const centre = { x: (body.x - l.bottle.cx) / s, y: (body.y - top()) / s };
      const sprite = cutPart(object, art, part, centre, s * dpr);
      sprite.ox *= s;
      sprite.oy *= s;
      return { body, sprite, spring: !!part.spring, swept: 0 };
    });
    const from = place(aim);
    glints = Array.from({ length: gentle ? 10 : Math.round(26 + 30 * power) }, () => {
      const a = rand() * Math.PI * 2;
      const v = gentle ? 20 + rand() * 40 : 140 + rand() * 520 * power;
      return {
        x: from.x + (rand() - 0.5) * 30,
        y: from.y + (rand() - 0.5) * 50,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - (gentle ? 0 : 220),
        turn: rand() * 6,
        size: 2 + rand() * 3.4,
        color: object.crumbs[Math.floor(rand() * object.crumbs.length)]!,
        still: false,
      };
    });
    puffs =
      object.smoke && !gentle
        ? Array.from({ length: 5 }, (_, i) => ({
            x: from.x + (rand() - 0.5) * object.half * s,
            y: from.y + (rand() - 0.5) * 60,
            vx: (i - 2) * 24,
            r: 11 + rand() * 9,
          }))
        : [];
    kept = { bodies: bodies.map((b) => ({ ...b })), glints: glints.map((g) => ({ ...g })) };
  }

  function replay(): void {
    if (state !== 'settled' || !kept || !world) return;
    const made = shards;
    const bodies = kept.bodies.map((b) => ({ ...b }));
    world = createWorld(
      { left: l.field.x0 + 2, right: l.field.x1 - 2, top: 4, floor: l.floorY + 2 },
      world.gravity,
    );
    world.bodies = bodies;
    shards = made.map((s, i) => ({ ...s, body: bodies[i]!, swept: 0 }));
    glints = kept.glints.map((g) => ({ ...g }));
    puffs = [];
    lastClink = 0;
    slow = true;
    sound.unlock();
    if (opts.still()) strike();
    else enter('swinging');
  }

  function moveGlints(dt: number): void {
    if (!world) return;
    for (const g of glints) {
      if (g.still) continue;
      g.vy += world.gravity * 0.8 * dt;
      g.vx *= 1 - dt * 1.4;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.turn += dt * 9;
      if (g.x < world.left + 3 || g.x > world.right - 3) {
        g.x = Math.max(world.left + 3, Math.min(world.right - 3, g.x));
        g.vx *= -0.5;
      }
      const floor = ground(world, g.x) - 1;
      if (g.y > floor) {
        g.y = floor;
        if (g.vy < 160 || world.age > 2) g.still = true;
        g.vy *= -0.35;
        g.vx *= 0.6;
      }
    }
  }

  function update(real: number): void {
    const ms = slow && (state === 'swinging' || state === 'impact' || state === 'falling') ? real * SLOW : real;
    time += ms;
    struck += ms;
    if (arriving < ARRIVE) arriving += ms;
    if (quake > 0) {
      quake = Math.max(0, quake - real / 380);
      // one decaying jolt, not a flicker
      const k = quake * quake * (7 + 15 * power);
      const t = (1 - quake) * 380;
      kick.style.transform = quake
        ? `translate(${(Math.sin(t / 19) * k * 0.6).toFixed(1)}px, ${(Math.cos(t / 27) * k).toFixed(1)}px) scale(${(1 + quake * quake * 0.02 * power).toFixed(4)})`
        : '';
      // no dark gap at the edges while it shakes
      kick.style.boxShadow = quake ? `0 0 0 28px ${RED}` : '';
    }
    if (state === 'charging') charge = Math.min(1, time / FULL_CHARGE);
    else if (state === 'swinging') {
      if (time >= SWING) strike();
    } else if (state === 'impact') {
      // the pieces are cut behind the frozen picture, where the work cannot be seen
      if (!world) explode();
      if (time >= freeze() + object.collapse) enter('falling');
    } else if ((state === 'falling' || state === 'settled') && world) {
      const moving = advance(world, ms / 1000);
      moveGlints(Math.min(ms, 50) / 1000);
      for (const p of puffs) {
        p.x += (p.vx * ms) / 1000;
        p.y -= (46 * ms) / 1000;
      }
      if (world.age > 1.1) puffs = [];
      const hard = Math.max(0, ...world.knocks);
      if (hard > 260 && world.age * 1000 - lastClink > 38) {
        lastClink = world.age * 1000;
        sound.play((ac, out) => clink(ac, out, hard));
      }
      if (state === 'falling' && ((!moving && glints.every((g) => g.still)) || world.age > 2.6)) {
        lastClink = 0;
        slow = false;
        enter('settled');
        // another was asked for while this one was still falling
        if (next !== undefined) sweep();
      }
    } else if (state === 'sweeping') {
      // the broom crosses from the left and takes whatever it reaches
      const x = broomX();
      for (const s of shards) if (s.swept || s.body.x < x + 10) s.swept += ms;
      for (const s of shards) if (s.swept) {
        s.body.x += (ms / 1000) * (l.w * 2.4);
        s.body.y -= (ms / 1000) * Math.max(0, 260 - s.swept * 1.6);
        s.body.angle += (ms / 1000) * 7;
      }
      for (const g of glints) if (g.x < x + 10) g.x += (ms / 1000) * (l.w * 2.6);
      if (time >= SWEEP) reset();
    }
  }

  const broomX = () => -60 + (l.w + 160) * Math.min(1, time / SWEEP);

  function drawObject(dx: number, dy: number, turn: number, squash: number): void {
    ctx.save();
    ctx.translate(l.bottle.cx + dx, l.bottle.base + dy);
    ctx.rotate(turn);
    ctx.scale(1 + squash, 1 - squash);
    const s = unit();
    ctx.drawImage(art.whole, -(object.half + MARGIN) * s, -(object.tall + MARGIN) * s, art.whole.width / dpr, art.whole.height / dpr);
    ctx.restore();
  }

  function shadow(): void {
    ctx.fillStyle = 'rgba(27,16,54,.45)';
    ctx.beginPath();
    const foot = object.kind === 'bottle' ? 1.15 : 0.9;
    ctx.ellipse(l.bottle.cx + 4, l.bottle.base + 2, object.half * unit() * foot, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /** A painted burst, as on a film poster. */
  function star(at: Pt, r: number, spikes: number, color: string): void {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2 + 0.2;
      const reach = i % 2 ? r * 0.55 : r * (i % 4 ? 0.82 : 1);
      ctx.lineTo(at.x + Math.cos(a) * reach, at.y + Math.sin(a) * reach);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  function drawImpact(): void {
    const at = place(aim);
    const r = l.w * (0.3 + 0.18 * power);
    star(at, r, 13, YELLOW);
    star(at, r * 0.62, 11, ORANGE);
    drawObject(0, 0, 0, 0);
    // white cracks exactly where it is about to come apart
    ctx.save();
    ctx.lineJoin = 'round';
    const cracked = shot!.parts.filter((q) => !q.paint);
    for (const [color, width] of [[INK, 4], ['#fff', 2]] as const) {
      ctx.strokeStyle = color;
      for (const piece of cracked) {
        trace(ctx, piece.points.map(place));
        ctx.lineWidth = width * 0.55;
        ctx.stroke();
      }
      // the cracks that run out from the blow are the deep ones
      ctx.lineWidth = width * 1.5;
      ctx.beginPath();
      for (const piece of cracked) {
        const n = piece.points.length;
        for (let i = 0; i < n; i++) {
          const a = piece.points[i]!;
          const b = piece.points[(i + 1) % n]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const off = Math.abs((aim.x - a.x) * dy - (aim.y - a.y) * dx) / (Math.hypot(dx, dy) || 1);
          if (off < 1) {
            const p = place(a);
            const q = place(b);
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
          }
        }
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.5;
      const far = r * (0.95 + ((i * 7) % 5) * 0.09);
      ctx.beginPath();
      ctx.moveTo(at.x + Math.cos(a - 0.03) * 8, at.y + Math.sin(a - 0.03) * 8);
      ctx.lineTo(at.x + Math.cos(a) * far, at.y + Math.sin(a) * far);
      ctx.lineTo(at.x + Math.cos(a + 0.03) * 8, at.y + Math.sin(a + 0.03) * 8);
      ctx.fill();
    }
    ctx.restore();
    star(at, 17, 8, '#fff');
  }

  /** The object's own death throes, between the blow and the fall. */
  function drawDying(t: number): void {
    ctx.save();
    ctx.translate(l.bottle.cx, top());
    ctx.scale(unit(), unit());
    ctx.lineJoin = ctx.lineCap = 'round';
    object.dying!(ctx, art, t, opts.still());
    ctx.restore();
  }

  /** Short brush strokes round a thing that is about to give. */
  function drawStrain(): void {
    const marks = Math.floor(charge * 5) + 1;
    ctx.lineCap = 'round';
    const tall = object.tall * unit();
    for (const side of [-1, 1]) {
      for (let i = 0; i < marks; i++) {
        const y = l.bottle.base - tall * (0.2 + 0.14 * i);
        const x = l.bottle.cx + side * (Math.min(object.half * unit() + 6, l.w / 2 - l.edge - 18) + Math.sin(time / 45 + i) * 2 * charge);
        const len = 9 + 15 * charge;
        for (const [color, width] of [[INK, 8], [i % 2 ? '#fff' : PINK, 4]] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + side * len * 0.6, y - 2, x + side * len, y - 7 + i);
          ctx.stroke();
        }
      }
    }
  }

  /** A jharu: a bound bundle of coconut-leaf ribs. */
  function drawBroom(): void {
    const x = broomX();
    const y = l.floorY;
    ctx.save();
    ctx.translate(x, y - 6);
    ctx.rotate(0.5 + Math.sin(time / 70) * 0.12);
    ctx.lineCap = 'round';
    for (const [color, width] of [[INK, 4.5], ['#E3B04B', 2.4]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      for (let i = -7; i <= 7; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 1.2, -70);
        ctx.quadraticCurveTo(i * 2.5, -40, i * 6, 6 - Math.abs(i));
        ctx.stroke();
      }
    }
    ctx.fillStyle = RED;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-13, -118, 26, 54, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = YELLOW;
    for (const at of [-112, -74]) {
      ctx.fillRect(-13, at, 26, 6);
      ctx.strokeRect(-13, at, 26, 6);
    }
    ctx.restore();
  }

  /** Painted clouds, each a ring of bumps; they swell and then shrink away. */
  function drawPuffs(): void {
    const age = world!.age;
    const size = Math.min(1, age * 3) * Math.max(0, Math.min(1, (1.1 - age) * 2.4));
    for (const p of puffs) {
      const r = p.r * size;
      if (r < 6) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 0.85, 0, Math.PI * 2);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const x = p.x + Math.cos(a) * r * 0.7;
        const y = p.y + Math.sin(a) * r * 0.7;
        ctx.moveTo(x + r * 0.5, y);
        ctx.arc(x, y, r * 0.5, 0, Math.PI * 2);
      }
      // the ink goes down first, so only the outer edge of the cloud shows
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#FFF4CF';
      ctx.fill();
    }
  }

  function drawTool(pose: Pose | undefined): void {
    if (!pose || !toolArt) return;
    const at = place(aim);
    const s = toolScale();
    const { canvas: picture, shape } = toolArt;
    ctx.save();
    ctx.globalAlpha = pose.alpha;
    ctx.translate(at.x + pose.x * s, at.y + pose.y * s);
    ctx.rotate(pose.turn);
    ctx.scale(s, s);
    ctx.drawImage(picture, shape.x, shape.y, shape.w, shape.h);
    ctx.restore();
  }

  /** How far back it is: quickly at first, and even a tap gets a proper swing. */
  const drawn = () => 0.3 + 0.7 * (1 - (1 - charge) ** 2);

  /** The tool, over everything else. */
  function drawStrike(): void {
    if (opts.still()) return;
    if (state === 'charging') {
      const pose = raised(tool, drawn());
      const shake = charge * charge * 1.6;
      drawTool({ ...pose, x: pose.x + Math.sin(time / 19) * shake, alpha: Math.min(1, time / 70) });
    } else if (state === 'swinging') drawTool(falling(tool, drawn(), Math.min(1, time / SWING)));
    else if (state === 'impact' || state === 'falling') drawTool(after(tool, struck, freeze()));
  }

  function draw(): void {
    if (!l || !art) return;
    drawScene();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStrike();
  }

  function drawScene(): void {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, l.w, l.h);
    if (state === 'ready' || state === 'charging' || state === 'swinging') {
      shadow();
      if (state === 'charging' && !opts.still()) {
        const shake = charge * charge;
        drawObject(Math.sin(time / 17) * 3.6 * shake, 0, Math.sin(time / 23) * 0.035 * shake, 0.035 * charge);
      } else {
        // a new one is set down with a small bounce
        const t = Math.min(1, arriving / ARRIVE);
        const drop = opts.still() ? 0 : t < 0.7 ? (1 - (t / 0.7) ** 2) * -l.bottle.h * 0.3 : -Math.sin(((t - 0.7) / 0.3) * Math.PI) * 7;
        ctx.globalAlpha = Math.min(1, t * 3);
        drawObject(0, drop, 0, 0);
        ctx.globalAlpha = 1;
      }
      if (state === 'charging') drawStrain();
      return;
    }
    if (state === 'impact') {
      if (object.collapse && time >= freeze()) drawDying(Math.min(1, (time - freeze()) / object.collapse));
      else if (opts.still()) drawObject(0, 0, 0, 0);
      else drawImpact();
      return;
    }
    // resting pieces first, so the flying ones pass in front of the pile
    for (const flying of [false, true]) {
      for (const s of shards) {
        if ((s.body.state === 'flying') !== flying) continue;
        const { x, y, angle } = s.body;
        const cos = Math.cos(angle) * dpr;
        const sin = Math.sin(angle) * dpr;
        ctx.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr);
        const { canvas: picture, ox, oy } = s.sprite;
        const stretch = s.spring && flying && world ? 1 + 0.4 * Math.sin(world.age * 34) * Math.exp(-world.age * 2.4) : 1;
        ctx.drawImage(picture, -ox, -oy * stretch, picture.width / dpr, (picture.height / dpr) * stretch);
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (world && puffs.length) drawPuffs();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = INK;
    for (const g of glints) {
      ctx.fillStyle = g.color;
      ctx.beginPath();
      // every fourth crumb catches the light as a little star
      const sparkle = g.size > 4.5;
      for (let i = 0; i < (sparkle ? 8 : 3); i++) {
        const a = g.turn + i * (sparkle ? Math.PI / 4 : 2.1);
        const r = sparkle ? g.size * (i % 2 ? 0.4 : 1.8) : i ? g.size * 0.7 : g.size * 1.5;
        ctx.lineTo(g.x + Math.cos(a) * r, g.y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (state === 'sweeping') drawBroom();
  }

  function tick(ms: number): void {
    update(ms);
    draw();
  }

  const busy = () => (state !== 'settled' && !(state === 'ready' && arriving >= ARRIVE) ? true : quake > 0);

  function loop(now: number): void {
    frame = 0;
    // a tab left in the background must not skip the fall
    tick(Math.min(100, Math.max(0, now - last)));
    last = now;
    if (busy()) frame = requestAnimationFrame(loop);
  }

  function wake(): void {
    if (opts.manual || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }

  function sweep(): void {
    if (state !== 'settled' && state !== 'falling') return;
    slow = false;
    stopBoom?.();
    stopBoom = undefined;
    sound.unlock();
    sound.play(swish);
    if (opts.still()) reset();
    else enter('sweeping');
  }

  return {
    resize,
    set,
    setTool,
    press,
    release,
    cancel,
    tick,
    sweep,
    replay,
    get state() {
      return state;
    },
    get pieces() {
      return state === 'ready' || state === 'charging' ? 0 : (shot?.parts.length ?? 0);
    },
    /** how many are glass or casing cut from the picture */
    get shards() {
      return state === 'ready' || state === 'charging' ? 0 : (shot?.parts.filter((q) => !q.paint).length ?? 0);
    },
    get kind() {
      return next ?? object.kind;
    },
    get replaying() {
      return slow;
    },
    get shot() {
      return shot;
    },
    /** where every piece is, for tests */
    get where() {
      return shards.map((s) => ({ x: s.body.x, y: s.body.y }));
    },
  };
}
