/** The only noise: a shell heard from far across the river, a moment after it is seen. */
let cache: AudioBuffer | undefined;

export const thump =
  (delay: number, loud = 1) =>
  (ctx: AudioContext, out: AudioNode): void => {
    const at = ctx.currentTime + delay;
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.frequency.setValueAtTime(92, at);
    tone.frequency.exponentialRampToValueAtTime(38, at + 0.45);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.7 * loud, at + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
    tone.connect(gain).connect(out);
    tone.start(at);
    tone.stop(at + 1);

    if (!cache || cache.sampleRate !== ctx.sampleRate) {
      cache = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = cache.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const rumble = ctx.createBufferSource();
    const muffle = ctx.createBiquadFilter();
    const tail = ctx.createGain();
    rumble.buffer = cache;
    muffle.type = 'lowpass';
    muffle.frequency.value = 180;
    tail.gain.setValueAtTime(0.0001, at);
    tail.gain.exponentialRampToValueAtTime(0.9 * loud, at + 0.04);
    tail.gain.exponentialRampToValueAtTime(0.0001, at + 0.95);
    rumble.connect(muffle).connect(tail).connect(out);
    rumble.start(at);
    rumble.stop(at + 1);
  };
