/** The object on its ledge: holding, the blow, the falling glass, and the sweeping up. */
import { INK, ORANGE, PINK, RED, YELLOW } from './art/palette';
import { burst } from './burst';
import { inside, type Pt } from './geom';
import type { Layout } from './layout';
import { MARGIN, paintBottle, trace } from './paint';
import { advance, createWorld, ground, type Body, type World } from './physics';
import { HALF, outline, TALL } from './shape';
import { shatter, SHARD_AREA, type Piece } from './shatter';
import type { Sound } from '../../../shared/sound';
import { breakGlass, clink, strain, swish } from './sounds';

export type State = 'ready' | 'charging' | 'impact' | 'falling' | 'settled' | 'sweeping';

const FULL_CHARGE = 900;
const SWEEP = 620;
const ARRIVE = 420;

interface Shard {
  body: Body;
  sprite: HTMLCanvasElement;
  /** where the centre of mass sits inside the sprite, in CSS pixels */
  ox: number;
  oy: number;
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

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** shaken on impact */
  kick: HTMLElement;
  sound: Sound;
  rand: () => number;
  still: () => boolean;
  onState: (state: State) => void;
  /** frames are driven by hand, for filmstrips */
  manual?: boolean;
}

export function createStage(opts: StageOptions) {
  const { canvas, kick, sound, rand } = opts;
  const ctx = canvas.getContext('2d')!;
  let l: Layout;
  let dpr = 1;
  let year = '';
  let font = '';
  let bottle: HTMLCanvasElement;
  let state: State = 'ready';
  /** ms in the present state */
  let time = 0;
  let arriving = ARRIVE;
  let charge = 0;
  let power = 0;
  let aim: Pt = { x: 0, y: 190 };
  let pieces: Piece[] = [];
  let world: World | undefined;
  let shards: Shard[] = [];
  let glints: Glint[] = [];
  let quake = 0;
  let stopStrain: (() => void) | undefined;
  let lastClink = 0;
  let frame = 0;
  let last = 0;
  let shardCount = 0;

  const unit = () => l.bottle.h / TALL;
  const place = (q: Pt): Pt => ({ x: l.bottle.cx + q.x * unit(), y: l.bottle.base - l.bottle.h + q.y * unit() });

  function enter(next: State): void {
    state = next;
    time = 0;
    opts.onState(next);
    wake();
  }

  function repaintBottle(): void {
    bottle = paintBottle(unit() * dpr, year, font);
  }

  function resize(next: Layout): void {
    const moved = l ? { x: next.bottle.cx - l.bottle.cx, y: next.floorY - l.floorY, w: next.w - l.w } : undefined;
    l = next;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(l.w * dpr);
    canvas.height = Math.round(l.h * dpr);
    repaintBottle();
    if (moved?.w) reset();
    else if (moved && world) {
      world.floor = l.floorY;
      for (const s of shards) s.body.y += moved.y;
    }
    draw();
  }

  function setWords(nextYear: string, nextFont: string): void {
    year = nextYear;
    font = nextFont;
    if (l) {
      repaintBottle();
      draw();
    }
  }

  function reset(): void {
    world = undefined;
    shards = [];
    glints = [];
    pieces = [];
    shardCount = 0;
    charge = 0;
    quake = 0;
    kick.style.transform = '';
    arriving = 0;
    enter('ready');
  }

  /** `at` is where the player touched, in canvas CSS pixels. */
  function press(at?: Pt): void {
    if (state !== 'ready') return;
    const s = unit();
    const touched = at && { x: (at.x - l.bottle.cx) / s, y: (at.y - (l.bottle.base - l.bottle.h)) / s };
    aim = touched && inside(touched, outline) ? touched : { x: (rand() - 0.5) * 60, y: 140 + rand() * 90 };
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

  function release(): void {
    if (state !== 'charging') return;
    hush();
    charge = Math.min(1, time / FULL_CHARGE);
    power = 0.3 + 0.7 * charge;
    pieces = shatter(outline, aim, 27 + power * 16 + rand() * 2, rand);
    shardCount = pieces.filter((q) => q.area >= SHARD_AREA).length;
    enter('impact');
    sound.play((ac, out) => breakGlass(ac, out, power));
    if (!opts.still()) {
      quake = 1;
      navigator.vibrate?.([Math.round(25 + 45 * power), 40, 18]);
    }
    draw();
  }

  /** The picture of one piece, cut from the bottle so paint and lettering stay where they were. */
  function cut(piece: Piece, body: Body): Shard {
    const s = unit();
    const xs = piece.points.map((q) => q.x);
    const ys = piece.points.map((q) => q.y);
    const x0 = Math.min(...xs) - 3;
    const y0 = Math.min(...ys) - 3;
    const sprite = document.createElement('canvas');
    sprite.width = Math.ceil((Math.max(...xs) - x0 + 3) * s * dpr);
    sprite.height = Math.ceil((Math.max(...ys) - y0 + 3) * s * dpr);
    const g = sprite.getContext('2d')!;
    g.scale(s * dpr, s * dpr);
    g.translate(-x0, -y0);
    g.save();
    trace(g, piece.points);
    g.clip();
    g.drawImage(bottle, -HALF - MARGIN, -MARGIN, bottle.width / (s * dpr), bottle.height / (s * dpr));
    // the thickness of the glass shows along the break
    g.lineJoin = 'round';
    g.strokeStyle = '#D9FFE6';
    g.lineWidth = 3.4 / s;
    g.stroke();
    g.restore();
    trace(g, piece.points);
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 1.9 / s;
    g.stroke();
    const centre = { x: (body.x - l.bottle.cx) / s, y: (body.y - (l.bottle.base - l.bottle.h)) / s };
    return { body, sprite, ox: (centre.x - x0) * s, oy: (centre.y - y0) * s, swept: 0 };
  }

  function explode(): void {
    const gentle = opts.still();
    world = createWorld(
      { left: l.field.x0 + 2, right: l.field.x1 - 2, top: l.tin + 4, floor: l.floorY + 2 },
      gentle ? 600 : 2400,
    );
    const bodies = burst(pieces, place, aim, power, rand, gentle);
    world.bodies = bodies;
    shards = bodies.map((body, i) => cut(pieces[i]!, body));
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
        color: ['#fff', '#D9FFE6', YELLOW, '#8FE3B0'][Math.floor(rand() * 4)]!,
        still: false,
      };
    });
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
        if (g.vy < 160 || time > 2000) g.still = true;
        g.vy *= -0.35;
        g.vx *= 0.6;
      }
    }
  }

  function update(ms: number): void {
    time += ms;
    if (arriving < ARRIVE) arriving += ms;
    if (quake > 0) {
      quake = Math.max(0, quake - ms / 380);
      // one decaying jolt, not a flicker
      const k = quake * quake * (5 + 11 * power);
      const t = (1 - quake) * 380;
      kick.style.transform = quake
        ? `translate(${(Math.sin(t / 19) * k * 0.6).toFixed(1)}px, ${(Math.cos(t / 27) * k).toFixed(1)}px) scale(${(1 + quake * quake * 0.02 * power).toFixed(4)})`
        : '';
    }
    if (state === 'charging') charge = Math.min(1, time / FULL_CHARGE);
    else if (state === 'impact') {
      // the shards are cut behind the frozen picture, where the work cannot be seen
      if (!world) explode();
      if (time >= (opts.still() ? 0 : 62 + 28 * power)) enter('falling');
    } else if ((state === 'falling' || state === 'settled') && world) {
      const moving = advance(world, ms / 1000);
      moveGlints(Math.min(ms, 50) / 1000);
      const hard = Math.max(0, ...world.knocks);
      if (hard > 260 && time - lastClink > 45) {
        lastClink = time;
        sound.play((ac, out) => clink(ac, out, hard));
      }
      if (state === 'falling' && !moving && glints.every((g) => g.still)) {
        lastClink = 0;
        enter('settled');
      } else if (state === 'falling' && time > 2600) enter('settled');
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

  function drawBottle(dx: number, dy: number, turn: number, squash: number): void {
    ctx.save();
    ctx.translate(l.bottle.cx + dx, l.bottle.base + dy);
    ctx.rotate(turn);
    ctx.scale(1 + squash, 1 - squash);
    const s = unit();
    ctx.drawImage(bottle, -(HALF + MARGIN) * s, -(TALL + MARGIN) * s, bottle.width / dpr, bottle.height / dpr);
    ctx.restore();
  }

  function shadow(): void {
    ctx.fillStyle = 'rgba(27,16,54,.45)';
    ctx.beginPath();
    ctx.ellipse(l.bottle.cx + 4, l.bottle.base + 2, HALF * unit() * 1.15, 6, 0, 0, Math.PI * 2);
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
    drawBottle(0, 0, 0, 0);
    // white cracks exactly where it is about to come apart
    ctx.save();
    ctx.lineJoin = 'round';
    for (const [color, width] of [[INK, 4], ['#fff', 2]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      for (const piece of pieces) {
        trace(ctx, piece.points.map(place));
        ctx.lineWidth = width * 0.55;
        ctx.stroke();
      }
      // the cracks that run out from the blow are the deep ones
      ctx.lineWidth = width * 1.5;
      ctx.beginPath();
      for (const piece of pieces) {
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

  /** Short brush strokes round a bottle that is about to give. */
  function drawStrain(): void {
    const marks = Math.floor(charge * 5) + 1;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let i = 0; i < marks; i++) {
        const y = l.bottle.base - l.bottle.h * (0.2 + 0.14 * i);
        const x = l.bottle.cx + side * (HALF * unit() + 8 + Math.sin(time / 45 + i) * 2 * charge);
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

  function draw(): void {
    if (!l) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, l.w, l.h);
    if (state === 'ready' || state === 'charging') {
      shadow();
      if (state === 'charging' && !opts.still()) {
        const shake = charge * charge;
        drawBottle(Math.sin(time / 17) * 3.6 * shake, 0, Math.sin(time / 23) * 0.035 * shake, 0.035 * charge);
      } else {
        // a new bottle is set down with a small bounce
        const t = Math.min(1, arriving / ARRIVE);
        const drop = opts.still() ? 0 : t < 0.7 ? (1 - (t / 0.7) ** 2) * -l.bottle.h * 0.3 : -Math.sin(((t - 0.7) / 0.3) * Math.PI) * 7;
        ctx.globalAlpha = Math.min(1, t * 3);
        drawBottle(0, drop, 0, 0);
        ctx.globalAlpha = 1;
      }
      if (state === 'charging') drawStrain();
      return;
    }
    if (state === 'impact') {
      if (opts.still()) drawBottle(0, 0, 0, 0);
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
        ctx.drawImage(s.sprite, -s.ox, -s.oy, s.sprite.width / dpr, s.sprite.height / dpr);
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

  const busy = () => state !== 'settled' && !(state === 'ready' && arriving >= ARRIVE) ? true : quake > 0;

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

  return {
    resize,
    setWords,
    press,
    release,
    cancel,
    tick,
    sweep(): void {
      if (state !== 'settled' && state !== 'falling') return;
      sound.unlock();
      sound.play(swish);
      if (opts.still()) reset();
      else enter('sweeping');
    },
    get state() {
      return state;
    },
    get shards() {
      return shardCount;
    },
  };
}
