import { describe, expect, test } from 'vitest';
import { burstState, LIFE, TIMES } from '../timeline';
import { type Cue, type Item, length, programme, SPARSE } from './programme';

const items = (n: number, own = true): Item[] =>
  Array.from({ length: n }, (_, i) => ({ number: i + 1, shell: i % 8, message: i % 12, own: own && i === Math.floor(n / 2) }));

/** The most shells opening within any one second. */
const busiest = (cues: Cue[]) =>
  Math.max(...cues.map((c) => cues.filter((o) => o.at >= c.at && o.at < c.at + 1).length));

describe('the programme', () => {
  test('never more than three openings in a second, whatever the number', () => {
    for (let n = 1; n <= 60; n++)
      for (const own of [true, false]) expect(busiest(programme(items(n, own), n)), `${n}`).toBeLessThanOrEqual(3);
  });

  test('every firework goes up, and no invented ones', () => {
    for (let n = 1; n <= 60; n++) {
      const cues = programme(items(n), n);
      expect(new Set(cues.map((c) => c.item.number)).size).toBe(n);
      // a sparse sky sends the same ones up once more, together
      expect(cues).toHaveLength(n === 1 || n > SPARSE ? n : n * 2);
    }
  });

  test('a full sky runs about ninety seconds: opening, yours alone, build, finale', () => {
    const cues = programme(items(60));
    expect(length(cues)).toBeGreaterThan(75);
    expect(length(cues)).toBeLessThan(100);
    const own = cues.find((c) => c.item.own)!;
    expect(own.size).toBe('own');
    for (const other of cues) if (other !== own) expect(Math.abs(other.at - own.at)).toBeGreaterThanOrEqual(6);
    const within = (from: number, to: number) => cues.filter((c) => c.at >= from && c.at < to).length;
    expect(within(0, 20)).toBeLessThan(6);
    expect(within(65, 90)).toBeGreaterThan(within(30, 45));
  });

  test('one firework is not kept waiting', () => {
    const cues = programme(items(1));
    expect(cues[0]!.at).toBeLessThan(2);
    expect(length(cues)).toBeLessThan(10);
  });

  test('with reduced motion nothing travels and each shell fades slowly', () => {
    for (let age = 0; age < LIFE + 1; age += 0.05) {
      const state = burstState(age, true);
      expect([state.rise, state.trail, state.layers[0]!.scale]).toEqual([null, 0, 1]);
      expect(Math.abs(state.layers[0]!.alpha - burstState(age + 0.05, true).layers[0]!.alpha)).toBeLessThan(0.05);
    }
    expect(TIMES.open).toBeGreaterThan(1);
  });
});
