/**
 * The noise of breaking, computed ahead of the blow as plain samples: hundreds of ringing fragments
 * would be too many live voices for a phone. Small speakers play almost nothing below 200 Hz, so
 * every blow is driven hard enough to be felt through its overtones.
 */
import type { Kind } from './objects/types';

export const RATE = 44100;
export type Tool = 'hammer' | 'stamp';
type Rand = () => number;

/** White noise between two one-pole filters, dying away. */
function hiss(tape: Float32Array, rand: Rand, at: number, amp: number, decay: number, from: number, to: number): void {
  const start = Math.round(at * RATE);
  const end = Math.min(tape.length, start + Math.round(decay * 6 * RATE));
  const fade = Math.exp(-1 / (decay * RATE));
  const a = 1 - Math.exp((-2 * Math.PI * to) / RATE);
  const b = 1 - Math.exp((-2 * Math.PI * from) / RATE);
  let low = 0;
  let floor = 0;
  let level = amp;
  for (let n = start; n < end; n++) {
    low += a * (rand() * 2 - 1 - low);
    floor += b * (low - floor);
    tape[n]! += (low - floor) * level;
    level *= fade;
  }
}

/** One struck tone. */
function ring(tape: Float32Array, at: number, freq: number, amp: number, decay: number): void {
  if (freq > RATE * 0.42) return;
  const start = Math.round(at * RATE);
  const end = Math.min(tape.length, start + Math.round(decay * 6 * RATE));
  const w = (2 * Math.PI * freq) / RATE;
  const r = Math.exp(-1 / (decay * RATE));
  const turn = 2 * r * Math.cos(w);
  const keep = r * r;
  let before = 0;
  let now = Math.sin(w) * r * amp;
  for (let n = start; n < end; n++) {
    tape[n]! += now;
    const next = turn * now - keep * before;
    before = now;
    now = next;
  }
}

/** A blow: a falling tone, driven so that it has a body on a small speaker too. */
function knock(tape: Float32Array, at: number, from: number, to: number, amp: number, decay: number, drive: number): void {
  const start = Math.round(at * RATE);
  const end = Math.min(tape.length, start + Math.round(decay * 6 * RATE));
  let phase = 0;
  for (let n = start; n < end; n++) {
    const t = (n - start) / RATE;
    phase += (2 * Math.PI * (to + (from - to) * Math.exp(-t / (decay * 0.3)))) / RATE;
    tape[n]! += Math.tanh(drive * Math.sin(phase) * Math.exp(-t / decay)) * amp;
  }
}

/** A plate of glass ringing: its overtones are not in tune with each other. */
function glass(tape: Float32Array, at: number, freq: number, amp: number, decay: number): void {
  for (const [ratio, level] of [[1, 1], [2.32, 0.7], [4.25, 0.4]] as const) ring(tape, at, freq * ratio, amp * level, decay / Math.sqrt(ratio));
}

const between = (rand: Rand, low: number, high: number) => low * (high / low) ** rand();

/** Many pieces, most of them early. */
function shower(rand: Rand, count: number, from: number, long: number, bias: number, piece: (at: number, late: number) => void): void {
  for (let i = 0; i < count; i++) {
    const late = rand() ** bias;
    piece(from + late * long, late);
  }
}

/** Driven a little, then brought to full level. */
function master(tape: Float32Array, drive: number): Float32Array {
  let peak = 0;
  for (const v of tape) peak = Math.max(peak, Math.abs(v));
  const gain = drive / (peak || 1);
  const full = Math.tanh(drive);
  const tail = Math.min(tape.length, Math.round(0.05 * RATE));
  for (let n = 0; n < tape.length; n++) {
    const left = tape.length - n;
    tape[n] = ((Math.tanh(tape[n]! * gain) / full) * 0.98 * Math.min(1, left / tail));
  }
  return tape;
}

function bottle(rand: Rand): Float32Array {
  const tape = new Float32Array(Math.round(1.9 * RATE));
  // the crack, and the whole bottle ringing once before it is gone
  hiss(tape, rand, 0, 2.6, 0.012, 900, 16000);
  hiss(tape, rand, 0.004, 1.9, 0.035, 1500, 13000);
  knock(tape, 0, 620, 210, 0.5, 0.05, 2.5);
  for (const f of [940, 1370, 2210]) ring(tape, 0.001, f * (0.96 + rand() * 0.08), 0.4, 0.06);
  // it bursts, and bursts again as the neck goes
  shower(rand, 70, 0.004, 0.1, 1.6, (at) => glass(tape, at, between(rand, 1500, 6200), 0.1 + rand() * 0.16, 0.015 + rand() * 0.05));
  hiss(tape, rand, 0.1, 0.8, 0.03, 1200, 11000);
  shower(rand, 22, 0.1, 0.07, 1.4, (at) => glass(tape, at, between(rand, 1100, 4200), 0.1 + rand() * 0.16, 0.02 + rand() * 0.05));
  // then it rains
  shower(rand, 46, 0.2, 1.3, 1.3, (at, late) => glass(tape, at, between(rand, 1700, 7000), (0.02 + rand() ** 3 * 0.2) * (1 - late * 0.6), 0.015 + rand() * 0.07));
  shower(rand, 9, 0.3, 0.7, 1, (at) => {
    hiss(tape, rand, at, 0.28, 0.008, 1500, 12000);
    glass(tape, at, between(rand, 900, 2400), 0.12, 0.06);
  });
  return master(tape, 1.5);
}

/** The case of the television splits this long after the blow, when the tube has shut (stage.ts). */
export const TV_SPLIT = 0.64;
function tv(rand: Rand): Float32Array {
  const tape = new Float32Array(Math.round(2.5 * RATE));
  const wood = (at: number, amp: number) => {
    const f = between(rand, 210, 460);
    for (const [ratio, level] of [[1, 1], [1.73, 0.7], [2.9, 0.5], [4.4, 0.3]] as const) ring(tape, at, f * ratio, amp * level, 0.05 + rand() * 0.04);
    hiss(tape, rand, at, amp * 1.6, 0.008, 700, 6000);
  };
  // the screen cracks
  hiss(tape, rand, 0, 2, 0.014, 700, 14000);
  knock(tape, 0, 480, 170, 0.6, 0.07, 3);
  wood(0, 0.5);
  shower(rand, 14, 0.004, 0.08, 1.4, (at) => glass(tape, at, between(rand, 1600, 5200), 0.22, 0.05));
  // the whine of the picture shutting, then sparks
  let phase = 0;
  const from = Math.round(0.03 * RATE);
  const to = Math.round(0.46 * RATE);
  for (let n = from; n < to; n++) {
    const k = (n - from) / (to - from);
    phase += (2 * Math.PI * 6800 * (150 / 6800) ** k) / RATE;
    tape[n]! += Math.sin(phase) * 0.09 * Math.min(1, k * 20) * (1 - k * 0.5);
  }
  for (let i = 0; i < 9; i++) hiss(tape, rand, 0.44 + i * 0.02 + rand() * 0.012, 0.6, 0.005, 2000, 15000);
  // the implosion takes the case with it
  hiss(tape, rand, TV_SPLIT, 2.4, 0.03, 300, 12000);
  hiss(tape, rand, TV_SPLIT, 2.4, 0.07, 120, 1800);
  knock(tape, TV_SPLIT, 420, 95, 1.1, 0.12, 5);
  shower(rand, 9, TV_SPLIT, 0.4, 1.3, (at) => wood(at, 0.18 + rand() * 0.3));
  shower(rand, 60, TV_SPLIT, 0.16, 1.5, (at) => glass(tape, at, between(rand, 1300, 5200), 0.08 + rand() * 0.14, 0.015 + rand() * 0.05));
  shower(rand, 36, TV_SPLIT + 0.2, 1.2, 1.3, (at, late) => glass(tape, at, between(rand, 1500, 6000), (0.02 + rand() ** 3 * 0.18) * (1 - late * 0.6), 0.015 + rand() * 0.06));
  shower(rand, 7, TV_SPLIT + 0.3, 0.9, 1, (at, late) => wood(at, 0.2 * (1 - late * 0.6)));
  return master(tape, 1.5);
}

/** The clock comes apart this long after the blow. */
export const CLOCK_SPLIT = 0.4;
function clock(rand: Rand): Float32Array {
  const tape = new Float32Array(Math.round(2.6 * RATE));
  const metal = (at: number, freq: number, amp: number, decay: number) => {
    for (const [ratio, level] of [[1, 1], [1.51, 0.6], [2.41, 0.6], [3.9, 0.35], [5.4, 0.2]] as const) ring(tape, at, freq * ratio, amp * level, decay / Math.sqrt(ratio));
  };
  // struck, the bells go off in fright
  hiss(tape, rand, 0, 2, 0.01, 800, 14000);
  knock(tape, 0, 520, 190, 0.6, 0.06, 3);
  metal(0, 610, 0.4, 0.12);
  for (let i = 0; i < 9; i++) metal(0.03 + i * 0.041, 1240 + (i % 2) * 130, 0.16, 0.04);
  // springs, gears, glass and tin
  const at = CLOCK_SPLIT;
  hiss(tape, rand, at, 2.2, 0.025, 500, 13000);
  knock(tape, at, 460, 130, 0.9, 0.12, 4);
  for (let i = 0; i < 7; i++) metal(at + rand() * 0.05, between(rand, 320, 1300), 0.2, 0.05 + rand() * 0.12);
  shower(rand, 40, at, 0.14, 1.5, (t) => glass(tape, t, between(rand, 1500, 5600), 0.09 + rand() * 0.14, 0.015 + rand() * 0.05));
  for (let i = 0; i < 4; i++) {
    // a spring let go: a tone that wobbles as it dies
    const start = Math.round((at + 0.05 + i * 0.12 + rand() * 0.05) * RATE);
    const f = between(rand, 260, 620);
    let phase = 0;
    for (let n = 0; n < 0.55 * RATE; n++) {
      const t = n / RATE;
      phase += (2 * Math.PI * f * (1 + 0.4 * Math.exp(-t * 6) * Math.sin(2 * Math.PI * (26 - 26 * t) * t))) / RATE;
      tape[start + n]! += Math.tanh(1.6 * Math.sin(phase)) * 0.12 * Math.exp(-t * 8);
    }
  }
  shower(rand, 26, at + 0.18, 1, 1.2, (t, late) => metal(t, between(rand, 900, 3800), (0.02 + rand() ** 2 * 0.12) * (1 - late * 0.6), 0.02 + rand() * 0.06));
  // from the floor, slower and flatter each time
  [0, 0.2, 0.46, 0.8].forEach((later, i) => metal(at + 0.85 + later, 1080 - i * 80, 0.2 - i * 0.03, i === 3 ? 0.24 : 0.08));
  return master(tape, 1.5);
}

const RECIPES: Record<Kind, (rand: Rand) => Float32Array> = { bottle, tv, clock };
export const breaking = (kind: Kind, rand: Rand): Float32Array => RECIPES[kind](rand);

/** The tool landing, under the break: steel, or a great block of wood and rubber. */
export function landing(tool: Tool, rand: Rand): Float32Array {
  const tape = new Float32Array(Math.round(0.6 * RATE));
  if (tool === 'hammer') {
    hiss(tape, rand, 0, 1.8, 0.005, 1500, 16000);
    knock(tape, 0, 560, 150, 1, 0.08, 5);
    knock(tape, 0, 150, 48, 0.8, 0.16, 2);
    for (const f of [1180, 2790, 4310]) ring(tape, 0, f, 0.35, 0.045);
  } else {
    hiss(tape, rand, 0, 2.4, 0.03, 150, 2600);
    knock(tape, 0, 330, 92, 1.2, 0.14, 6);
    knock(tape, 0, 120, 42, 0.9, 0.22, 2);
    for (const f of [390, 640, 910]) ring(tape, 0, f, 0.35, 0.06);
  }
  return master(tape, 2);
}
