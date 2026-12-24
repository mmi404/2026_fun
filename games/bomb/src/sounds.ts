/** The cracker's sounds, made with the shared sound plumbing: fuse hiss rising in pitch, a tick
    that quickens, the bang, and relief. Silent until a tap, and while muted. */
import { createSound } from '../../../shared/sound';

export const sound = createSound();

function noise(ctx: AudioContext, seconds: number): AudioBufferSourceNode {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

function tone(ctx: AudioContext, out: AudioNode, at: number, type: OscillatorType, from: number, to: number, long: number, level: number): OscillatorNode {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + long);
  gain.gain.setValueAtTime(level, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + long);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + long);
  return osc;
}

/** Starts the fuse for the time left; the returned function puts it out. */
export function fuse(ms: number): () => void {
  let stop = () => {};
  sound.play((ctx, out) => {
    const seconds = Math.max(0.1, ms / 1000);
    const start = ctx.currentTime;
    const bus = ctx.createGain();
    bus.connect(out);
    const hiss = noise(ctx, 1);
    hiss.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1500, start);
    filter.frequency.exponentialRampToValueAtTime(6500, start + seconds);
    const level = ctx.createGain();
    level.gain.value = 0.12;
    hiss.connect(filter).connect(level).connect(bus);
    hiss.start(start);
    hiss.stop(start + seconds);
    for (let at = 0; at < seconds; at += 0.16 + 0.7 * (1 - at / seconds) ** 1.3) {
      tone(ctx, bus, start + at, 'square', 1100 + 500 * (at / seconds), 700, 0.04, 0.12);
    }
    stop = () => {
      bus.disconnect();
      hiss.stop();
    };
  });
  return () => {
    try {
      stop();
    } catch {
      /* already over */
    }
  };
}

export function bang(): void {
  sound.play((ctx, out) => {
    const at = ctx.currentTime;
    const crack = noise(ctx, 1.1);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(7000, at);
    filter.frequency.exponentialRampToValueAtTime(180, at + 1);
    const level = ctx.createGain();
    level.gain.setValueAtTime(0.9, at);
    level.gain.exponentialRampToValueAtTime(0.001, at + 1.05);
    crack.connect(filter).connect(level).connect(out);
    crack.start(at);
    tone(ctx, out, at, 'sine', 140, 38, 0.7, 0.9);
  });
}

export function relief(): void {
  sound.play((ctx, out) => {
    [520, 660, 880].forEach((note, i) => tone(ctx, out, ctx.currentTime + i * 0.11, 'triangle', note, note, 0.22, 0.25));
  });
}
