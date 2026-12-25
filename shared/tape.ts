/**
 * Tools for loud, short noises, computed ahead of time as plain samples. No sounds of its own.
 * Small speakers play almost nothing below 200 Hz, so a blow is driven hard enough to be felt
 * through its overtones.
 */
export const RATE = 44100;
export type Rand = () => number;

/** White noise between two one-pole filters, dying away. */
export function hiss(tape: Float32Array, rand: Rand, at: number, amp: number, decay: number, from: number, to: number): void {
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
export function ring(tape: Float32Array, at: number, freq: number, amp: number, decay: number): void {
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
export function knock(tape: Float32Array, at: number, from: number, to: number, amp: number, decay: number, drive: number): void {
  const start = Math.round(at * RATE);
  const end = Math.min(tape.length, start + Math.round(decay * 6 * RATE));
  let phase = 0;
  for (let n = start; n < end; n++) {
    const t = (n - start) / RATE;
    phase += (2 * Math.PI * (to + (from - to) * Math.exp(-t / (decay * 0.3)))) / RATE;
    tape[n]! += Math.tanh(drive * Math.sin(phase) * Math.exp(-t / decay)) * amp;
  }
}

export const between = (rand: Rand, low: number, high: number) => low * (high / low) ** rand();

/** Many pieces, most of them early. */
export function shower(rand: Rand, count: number, from: number, long: number, bias: number, piece: (at: number, late: number) => void): void {
  for (let i = 0; i < count; i++) {
    const late = rand() ** bias;
    piece(from + late * long, late);
  }
}

/** Driven a little, then brought to full level. */
export function master(tape: Float32Array, drive: number): Float32Array {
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

/** What must be felt goes through here: squeezed and lifted so that it is loud on a phone, in a small hard room. */
const buses = new WeakMap<BaseAudioContext, AudioNode>();
export function loud(ctx: AudioContext, out: AudioNode): AudioNode {
  const known = buses.get(ctx);
  if (known) return known;
  const press = ctx.createDynamicsCompressor();
  press.threshold.value = -9;
  press.knee.value = 8;
  press.ratio.value = 3;
  press.attack.value = 0.008;
  press.release.value = 0.12;
  const room = ctx.createConvolver();
  const walls = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.5), ctx.sampleRate);
  const data = walls.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp((-i / data.length) * 7);
  room.buffer = walls;
  const send = ctx.createGain();
  send.gain.value = 0.1;
  // nothing leaves above full level, however much lands at once
  const lid = ctx.createWaveShaper();
  lid.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(((i - 512) / 512) * 1.5) / Math.tanh(1.5));
  const lift = ctx.createGain();
  lift.gain.value = 1.38;
  press.connect(lid);
  press.connect(send).connect(room).connect(lid);
  lid.connect(lift).connect(out);
  buses.set(ctx, press);
  return press;
}
