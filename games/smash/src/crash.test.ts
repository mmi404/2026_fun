import { describe, expect, test } from 'vitest';
import { seededRandom } from '../../../shared/random';
import { breaking, CLOCK_SPLIT, landing, RATE, TV_SPLIT } from './crash';

/** Level of a stretch of samples, in decibels below full, with what a phone cannot play taken out. */
function level(tape: Float32Array, from: number, to: number): number {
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

describe.each(['bottle', 'tv', 'clock'] as const)('%s', (kind) => {
  const tapes = [1, 2, 3].map((seed) => breaking(kind, seededRandom(seed)));
  test('hits hard on a small speaker, and never clips', () => {
    for (const tape of tapes) {
      expect(level(tape, 0, 0.05)).toBeGreaterThan(-18);
      expect(tape.every((v) => Math.abs(v) <= 1)).toBe(true);
    }
  });
  test('a sharp blow, then a rain of pieces, then silence', () => {
    const split = { bottle: 0, tv: TV_SPLIT, clock: CLOCK_SPLIT }[kind];
    for (const tape of tapes) {
      const blow = level(tape, split, split + 0.05);
      const rain = level(tape, split + 0.4, split + 0.9);
      expect(blow - rain).toBeGreaterThan(8);
      expect(rain).toBeGreaterThan(-45);
      expect(Math.abs(tape[tape.length - 1]!)).toBeLessThan(0.001);
    }
  });
});

test('both tools land with weight', () => {
  for (const tool of ['hammer', 'stamp'] as const) expect(level(landing(tool, seededRandom(4)), 0, 0.05)).toBeGreaterThan(-14);
});
