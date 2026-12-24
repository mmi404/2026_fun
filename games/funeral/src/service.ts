/** The service: the pressing of the card and the one bell. */
import type { Sound } from '../../../shared/sound';

/** The whole sequence, from a blank card to the last line inked. Must stay within four seconds. */
export const SERVICE_MS = 3500;

/* A struck bell: a hum, the prime, a minor third and the upper partials, each dying at its own rate. */
const PARTIALS: readonly (readonly [ratio: number, level: number, seconds: number])[] = [
  [0.5, 0.5, 4.2], [1, 0.9, 2.8], [1.19, 0.55, 2.4], [1.5, 0.3, 1.9], [2, 0.45, 1.5], [2.67, 0.18, 1], [3.01, 0.13, 0.8], [4.17, 0.08, 0.45],
];

export function toll(sound: Sound, delay: number): void {
  sound.play((ctx, out) => {
    const at = ctx.currentTime + delay;
    for (const [ratio, level, seconds] of PARTIALS) {
      const tone = ctx.createOscillator();
      const gain = ctx.createGain();
      tone.frequency.value = 262 * ratio;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(level * 0.22, at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
      tone.connect(gain).connect(out);
      tone.start(at);
      tone.stop(at + seconds + 0.05);
    }
  });
}

/** Plays the sequence on the card; any tap or key ends it at once. Reduced motion gets no sequence. */
export function press(card: HTMLElement, done: () => void = () => {}): () => void {
  const root = document.documentElement;
  const stop = () => {
    clearTimeout(timer);
    removeEventListener('pointerdown', stop, true);
    removeEventListener('keydown', stop, true);
    if (!card.classList.contains('pressing')) return;
    card.classList.remove('pressing');
    root.classList.remove('pressing-on');
    done();
  };
  card.classList.add('pressing');
  root.classList.add('pressing-on');
  const timer = setTimeout(stop, SERVICE_MS);
  addEventListener('pointerdown', stop, true);
  addEventListener('keydown', stop, true);
  return stop;
}

export const stillness = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
