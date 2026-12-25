/** What is heard, all generated; no files. The breaking itself is worked out in crash.ts. */
import { breaking, landing, RATE, type Tool } from './crash';
import type { Kind } from './objects/types';

let noise: AudioBuffer | undefined;

function hiss(ctx: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === ctx.sampleRate) return noise;
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

function envelope(ctx: AudioContext, out: AudioNode, at: number, peak: number, length: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(out);
  return gain;
}

function burstOfNoise(ctx: AudioContext, out: AudioNode, at: number, type: BiquadFilterType, freq: number, peak: number, length: number): void {
  const source = ctx.createBufferSource();
  source.buffer = hiss(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  source.connect(filter).connect(envelope(ctx, out, at, peak, length));
  source.start(at, Math.random() * 0.5);
  source.stop(at + length + 0.02);
}

/** One ringing fragment: two inharmonic partials. */
function ping(ctx: AudioContext, out: AudioNode, at: number, freq: number, peak: number, length: number): void {
  for (const [ratio, level] of [[1, 1], [2.76, 0.45]] as const) {
    const osc = ctx.createOscillator();
    osc.frequency.value = freq * ratio;
    osc.connect(envelope(ctx, out, at, peak * level, length / ratio));
    osc.start(at);
    osc.stop(at + length / ratio + 0.02);
  }
}

/** Everything that breaks goes through here: squeezed and lifted so that it is loud on a phone, in a small hard room. */
const buses = new WeakMap<BaseAudioContext, AudioNode>();
function bus(ctx: AudioContext, out: AudioNode): AudioNode {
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

/** Samples made ready while nothing moves: they take a phone a moment. */
const tapes = new Map<string, Float32Array>();
function tape(name: Kind | Tool): Float32Array {
  let made = tapes.get(name);
  if (!made) tapes.set(name, (made = name === 'hammer' || name === 'stamp' ? landing(name, Math.random) : breaking(name, Math.random)));
  return made;
}
export const prepare = (kind: Kind, tool: Tool): void => void (tape(kind), tape(tool));

export interface Blow {
  kind: Kind;
  tool: Tool;
  power: number;
  /** below 1 for the slow replay: the same noise, slowed and deepened */
  speed: number;
}

/** The blow and the breaking. Returns how to cut it short. */
export function boom(ctx: AudioContext, out: AudioNode, { kind, tool, power, speed }: Blow): () => void {
  const now = ctx.currentTime + 0.005;
  const gain = ctx.createGain();
  gain.gain.value = 0.3 + 0.7 * power * power;
  const bright = ctx.createBiquadFilter();
  bright.type = 'lowpass';
  bright.frequency.value = 4500 + 15000 * power;
  bright.connect(gain).connect(bus(ctx, out));
  const voices = ([[kind, 1], [tool, 0.9]] as const).map(([name, level]) => {
    const samples = tape(name);
    const buffer = ctx.createBuffer(1, samples.length, RATE);
    buffer.getChannelData(0).set(samples);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    // no two the same
    source.playbackRate.value = speed * (speed < 1 ? 1 : 0.93 + Math.random() * 0.14);
    const part = ctx.createGain();
    part.gain.value = level;
    source.connect(part).connect(bright);
    source.start(now);
    return source;
  });
  return () => {
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
    for (const v of voices) v.stop(ctx.currentTime + 0.3);
  };
}

/** The tool coming down through the air. */
export function whoosh(ctx: AudioContext, out: AudioNode): void {
  const now = ctx.currentTime + 0.002;
  const source = ctx.createBufferSource();
  source.buffer = hiss(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(420, now);
  filter.frequency.exponentialRampToValueAtTime(2600, now + 0.1);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(1, now + 0.085);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
  source.connect(filter).connect(gain).connect(out);
  source.start(now, Math.random() * 0.5);
  source.stop(now + 0.16);
}

/** A shard landing. */
export function clink(ctx: AudioContext, out: AudioNode, hard: number): void {
  const now = ctx.currentTime + 0.003;
  const level = Math.min(0.3, hard / 3600);
  const to = bus(ctx, out);
  burstOfNoise(ctx, to, now, 'highpass', 2400, level, 0.02);
  ping(ctx, to, now, 1500 + Math.random() * 3800, level, 0.05 + Math.random() * 0.1);
}

export function swish(ctx: AudioContext, out: AudioNode): void {
  const now = ctx.currentTime + 0.005;
  for (let i = 0; i < 3; i++) burstOfNoise(ctx, out, now + i * 0.11, 'bandpass', 1400 + i * 500, 0.5, 0.16);
  for (let i = 0; i < 6; i++) ping(ctx, out, now + 0.08 + Math.random() * 0.3, 2500 + Math.random() * 3000, 0.09, 0.08);
}

/** Rising strain while the blow is held. Returns how to stop it. */
export function strain(ctx: AudioContext, out: AudioNode): () => void {
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.7, now + 0.9);
  gain.connect(out);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 5;
  filter.frequency.setValueAtTime(300, now);
  filter.frequency.exponentialRampToValueAtTime(1900, now + 0.95);
  filter.connect(gain);
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(70, now);
  osc.frequency.exponentialRampToValueAtTime(330, now + 0.95);
  // a creaking tremor that quickens
  const tremor = ctx.createOscillator();
  tremor.frequency.setValueAtTime(9, now);
  tremor.frequency.linearRampToValueAtTime(30, now + 0.95);
  const depth = ctx.createGain();
  tremor.connect(depth).connect(osc.detune);
  depth.gain.value = 160;
  osc.connect(filter);
  osc.start(now);
  tremor.start(now);
  return () => {
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0.0001, t, 0.012);
    osc.stop(t + 0.1);
    tremor.stop(t + 0.1);
  };
}
