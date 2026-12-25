/** The cracker's sounds: a spitting fuse with a tick that quickens, the bang, and relief. The noises
    are worked out in cracker.ts. Silent until a tap, and while muted. */
import { createSound } from '../../../shared/sound';
import { loud, RATE } from '../../../shared/tape';
import { burst, sputter } from './cracker';

export const sound = createSound();

/** Made once each; the bang is made while the fuse burns, since it takes a phone a moment. */
const tapes = new Map<typeof burst, Float32Array>();
function tape(make: typeof burst): Float32Array {
  let made = tapes.get(make);
  if (!made) tapes.set(make, (made = make(Math.random)));
  return made;
}

function player(ctx: AudioContext, make: typeof burst): AudioBufferSourceNode {
  const samples = tape(make);
  const buffer = ctx.createBuffer(1, samples.length, RATE);
  buffer.getChannelData(0).set(samples);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  return source;
}

function tone(ctx: AudioContext, out: AudioNode, at: number, type: OscillatorType, from: number, to: number, long: number, level: number): void {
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
}

/** Starts the fuse for the time left; the returned function puts it out. */
export function fuse(ms: number): () => void {
  let stop = () => {};
  sound.play((ctx, out) => {
    const seconds = Math.max(0.1, ms / 1000);
    const start = ctx.currentTime;
    const bus = ctx.createGain();
    bus.connect(loud(ctx, out));
    const hiss = player(ctx, sputter);
    hiss.loop = true;
    // brighter, faster and louder as the flame comes nearer
    hiss.playbackRate.setValueAtTime(0.75, start);
    hiss.playbackRate.exponentialRampToValueAtTime(1.45, start + seconds);
    const level = ctx.createGain();
    level.gain.setValueAtTime(0.11, start);
    level.gain.exponentialRampToValueAtTime(0.25, start + seconds);
    hiss.connect(level).connect(bus);
    hiss.start(start);
    hiss.stop(start + seconds);
    for (let at = 0; at < seconds; at += 0.16 + 0.7 * (1 - at / seconds) ** 1.3) {
      const near = at / seconds;
      tone(ctx, bus, start + at, 'square', 1300 + 700 * near, 800, 0.05, 0.2 + 0.12 * near);
    }
    stop = () => {
      bus.disconnect();
      hiss.stop();
    };
    setTimeout(() => tape(burst), 300);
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
    const source = player(ctx, burst);
    // no two the same
    source.playbackRate.value = 0.94 + Math.random() * 0.12;
    source.connect(loud(ctx, out));
    source.start(ctx.currentTime + 0.005);
  });
}

export function relief(): void {
  sound.play((ctx, out) => {
    const to = loud(ctx, out);
    [520, 660, 880].forEach((note, i) => {
      tone(ctx, to, ctx.currentTime + i * 0.11, 'triangle', note, note, 0.3, 0.3);
      tone(ctx, to, ctx.currentTime + i * 0.11, 'sine', note * 2, note * 2, 0.2, 0.1);
    });
  });
}
