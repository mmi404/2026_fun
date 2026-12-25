/** For tests of made sounds. */
import { RATE } from './tape';

/** Level of a stretch of samples, in decibels below full, with what a phone cannot play taken out. */
export function phoneLevel(tape: Float32Array, from: number, to: number): number {
  const a = Math.exp((-2 * Math.PI * 300) / RATE);
  let low = 0;
  let sum = 0;
  let n = 0;
  tape.forEach((v, i) => {
    low = a * low + (1 - a) * v;
    if (i >= from * RATE && i < to * RATE) {
      sum += (v - low) ** 2;
      n++;
    }
  });
  return 10 * Math.log10(sum / n + 1e-12);
}
