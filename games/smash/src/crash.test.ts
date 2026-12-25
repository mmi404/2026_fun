import { describe, expect, test } from 'vitest';
import { seededRandom } from '../../../shared/random';
import { phoneLevel as level } from '../../../shared/phone-level';
import { breaking, CLOCK_SPLIT, landing, TV_SPLIT } from './crash';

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
