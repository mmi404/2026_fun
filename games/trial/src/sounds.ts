/** The courtroom's three noises, made on the spot: chalk, a murmuring gallery and the gavel. */
let cache: AudioBuffer | undefined;

function noise(ctx: AudioContext): AudioBufferSourceNode {
  if (!cache || cache.sampleRate !== ctx.sampleRate) {
    cache = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = cache.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = cache;
  source.loop = true;
  return source;
}

function burst(ctx: AudioContext, out: AudioNode, at: number, length: number, freq: number, q: number, peak: number): void {
  const source = noise(ctx);
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + Math.min(0.03, length / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(out);
  source.start(at, Math.random());
  source.stop(at + length + 0.02);
}

/** Short uneven strokes, like chalk dragged across board. */
export const scratch = (strokes: number) => (ctx: AudioContext, out: AudioNode) => {
  let at = ctx.currentTime;
  for (let i = 0; i < strokes; i++) {
    const length = 0.05 + Math.random() * 0.09;
    burst(ctx, out, at, length, 2600 + Math.random() * 1800, 1.4, 0.09);
    at += length * (0.9 + Math.random() * 0.5);
  }
};

/** Many low voices, none of them saying anything. */
export const murmur = (seconds: number) => (ctx: AudioContext, out: AudioNode) => {
  const start = ctx.currentTime;
  for (let voice = 0; voice < 4; voice++) {
    let at = start + voice * 0.13;
    while (at < start + seconds) {
      const length = 0.14 + Math.random() * 0.22;
      burst(ctx, out, at, length, 190 + voice * 90 + Math.random() * 120, 7, 0.28);
      at += length * 0.8;
    }
  }
};

/** Wood on wood, twice, the second one softer. */
export const gavel = (ctx: AudioContext, out: AudioNode) => {
  for (const [delay, loud] of [[0, 1], [0.17, 0.35]] as const) {
    const at = ctx.currentTime + delay;
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.frequency.setValueAtTime(190, at);
    tone.frequency.exponentialRampToValueAtTime(62, at + 0.16);
    gain.gain.setValueAtTime(0.9 * loud, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
    tone.connect(gain).connect(out);
    tone.start(at);
    tone.stop(at + 0.32);
    burst(ctx, out, at, 0.06, 1500, 0.8, 0.7 * loud);
  }
};
