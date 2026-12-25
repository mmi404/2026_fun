import { expect, test } from 'vitest';
import { phoneLevel } from '../../../shared/phone-level';
import { seededRandom } from '../../../shared/random';
import { burst, sputter } from './cracker';

test('the bang is loud on a small speaker, never clips, then rolls away to silence', () => {
  for (const seed of [1, 2, 3]) {
    const tape = burst(seededRandom(seed));
    const crack = phoneLevel(tape, 0, 0.05);
    const roll = phoneLevel(tape, 0.2, 0.5);
    const grit = phoneLevel(tape, 0.9, 1.6);
    expect(crack).toBeGreaterThan(-9);
    expect(crack - roll).toBeGreaterThan(4);
    expect(roll).toBeGreaterThan(-22);
    expect(roll - grit).toBeGreaterThan(6);
    expect(tape.every((v) => Math.abs(v) <= 1)).toBe(true);
    expect(Math.abs(tape[tape.length - 1]!)).toBeLessThan(0.001);
  }
});

test('the fuse spits without a gap, so that it can be repeated', () => {
  const tape = sputter(seededRandom(5));
  expect(tape.every((v) => Math.abs(v) <= 1)).toBe(true);
  for (let at = 0; at < 1.4; at += 0.1) expect(phoneLevel(tape, at, at + 0.1)).toBeGreaterThan(-32);
});
