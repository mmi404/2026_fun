/** Glass, generated on the spot; no files. Every break is a little different. */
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

export function breakGlass(ctx: AudioContext, out: AudioNode, power: number): void {
  const now = ctx.currentTime + 0.005;
  const loud = 0.55 + power * 0.45;
  // the blow, the crack, the spray
  const thud = ctx.createOscillator();
  thud.frequency.setValueAtTime(190 + Math.random() * 40, now);
  thud.frequency.exponentialRampToValueAtTime(45, now + 0.14);
  thud.connect(envelope(ctx, out, now, 0.55 * loud, 0.18));
  thud.start(now);
  thud.stop(now + 0.2);
  burstOfNoise(ctx, out, now, 'highpass', 1800 + Math.random() * 900, 0.65 * loud, 0.09);
  burstOfNoise(ctx, out, now + 0.02, 'bandpass', 4200 + Math.random() * 2500, 0.5 * loud, 0.32 + power * 0.2);
  const count = 12 + Math.round(power * 12);
  for (let i = 0; i < count; i++) {
    const late = Math.pow(Math.random(), 1.7) * 0.6;
    ping(ctx, out, now + 0.02 + late, 1700 + Math.random() * 5200, (0.11 - late * 0.12) * loud, 0.06 + Math.random() * 0.2);
  }
}

/** A shard landing. */
export function clink(ctx: AudioContext, out: AudioNode, hard: number): void {
  ping(ctx, out, ctx.currentTime + 0.003, 2600 + Math.random() * 3800, Math.min(0.07, hard / 14000), 0.05 + Math.random() * 0.08);
}

export function swish(ctx: AudioContext, out: AudioNode): void {
  const now = ctx.currentTime + 0.005;
  for (let i = 0; i < 3; i++) burstOfNoise(ctx, out, now + i * 0.11, 'bandpass', 1400 + i * 500, 0.22, 0.16);
  for (let i = 0; i < 6; i++) ping(ctx, out, now + 0.08 + Math.random() * 0.3, 2500 + Math.random() * 3000, 0.03, 0.08);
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

/** A thump of wood or tin giving way. */
function thud(ctx: AudioContext, out: AudioNode, at: number, from: number, peak: number, length: number): void {
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(from * 0.25, at + length);
  osc.connect(envelope(ctx, out, at, peak, length));
  osc.start(at);
  osc.stop(at + length + 0.02);
}

/** A struck bell: partials that are not quite in tune, the pitch allowed to sag. */
function bell(ctx: AudioContext, out: AudioNode, at: number, freq: number, peak: number, length: number, sag = 1): void {
  for (const [ratio, level] of [[1, 1], [2.41, 0.5], [3.9, 0.25]] as const) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(freq * ratio, at);
    osc.frequency.exponentialRampToValueAtTime(freq * ratio * sag, at + length);
    osc.connect(envelope(ctx, out, at, peak * level, length / Math.sqrt(ratio)));
    osc.start(at);
    osc.stop(at + length + 0.02);
  }
}

/** A spring let go: a tone that wobbles as it dies. */
function boing(ctx: AudioContext, out: AudioNode, at: number, freq: number, peak: number): void {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, at);
  const wobble = ctx.createOscillator();
  wobble.frequency.setValueAtTime(26, at);
  wobble.frequency.linearRampToValueAtTime(9, at + 0.5);
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(freq * 0.45, at);
  depth.gain.exponentialRampToValueAtTime(1, at + 0.5);
  wobble.connect(depth).connect(osc.frequency);
  osc.connect(envelope(ctx, out, at, peak, 0.55));
  for (const node of [osc, wobble]) {
    node.start(at);
    node.stop(at + 0.58);
  }
}

/** The tube: a blow, a falling whine as the picture shuts, a crack of spark, then glass and wood. */
export function breakTv(ctx: AudioContext, out: AudioNode, power: number): void {
  const now = ctx.currentTime + 0.005;
  const loud = 0.6 + power * 0.4;
  thud(ctx, out, now, 160, 0.6 * loud, 0.2);
  burstOfNoise(ctx, out, now, 'highpass', 2500, 0.3 * loud, 0.05);
  const whine = ctx.createOscillator();
  whine.frequency.setValueAtTime(7800, now);
  whine.frequency.exponentialRampToValueAtTime(130, now + 0.42);
  whine.connect(envelope(ctx, out, now, 0.14 * loud, 0.46));
  whine.start(now);
  whine.stop(now + 0.5);
  for (let i = 0; i < 6; i++) burstOfNoise(ctx, out, now + 0.42 + i * 0.022 + Math.random() * 0.01, 'bandpass', 3000 + Math.random() * 5000, 0.5 * loud, 0.03);
  const split = now + 0.58;
  thud(ctx, out, split, 95, 0.6 * loud, 0.34);
  burstOfNoise(ctx, out, split, 'lowpass', 900, 0.6 * loud, 0.2);
  for (let i = 0; i < 5; i++) thud(ctx, out, split + 0.05 + Math.random() * 0.3, 260 + Math.random() * 200, 0.2 * loud, 0.07);
  burstOfNoise(ctx, out, split + 0.01, 'highpass', 2600, 0.5 * loud, 0.14);
  for (let i = 0; i < 14; i++) {
    const late = Math.random() * 0.5;
    ping(ctx, out, split + late, 1900 + Math.random() * 4800, (0.09 - late * 0.12) * loud, 0.05 + Math.random() * 0.15);
  }
}

/** The clock: glass, springs, loose gears, and one last sad ring. */
export function breakClock(ctx: AudioContext, out: AudioNode, power: number): void {
  const now = ctx.currentTime + 0.005;
  const loud = 0.6 + power * 0.4;
  // the alarm starts up in protest
  for (let i = 0; i < 6; i++) bell(ctx, out, now + i * 0.045, 1320 + (i % 2) * 90, 0.12 * loud, 0.1);
  const split = now + 0.3;
  thud(ctx, out, split, 180, 0.55 * loud, 0.18);
  burstOfNoise(ctx, out, split, 'highpass', 2400, 0.55 * loud, 0.1);
  for (let i = 0; i < 4; i++) boing(ctx, out, split + 0.04 + i * 0.09 + Math.random() * 0.05, 220 + Math.random() * 420, 0.16 * loud);
  for (let i = 0; i < 16; i++) {
    const late = Math.random() * 0.7;
    ping(ctx, out, split + late, 1500 + Math.random() * 3600, (0.08 - late * 0.08) * loud, 0.04 + Math.random() * 0.1);
  }
  // then, from the floor, slower and flatter each time
  [0, 0.2, 0.46, 0.82].forEach((later, i) =>
    bell(ctx, out, split + 0.85 + later, 1180 - i * 70, (0.17 - i * 0.03) * loud, i === 3 ? 1.1 : 0.3, i === 3 ? 0.86 : 0.97),
  );
}
