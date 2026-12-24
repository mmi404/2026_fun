import { TAUNTS } from './strings';
import { describe, expect, it } from 'vitest';
import { BRANDS, POSES, RAY_COUNTS, SCHEMES, makeLabel } from './brand';

describe('brand names', () => {
  it('has at least 40 pairs, unique in both languages', () => {
    expect(BRANDS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(BRANDS.map(([en]) => en)).size).toBe(BRANDS.length);
    expect(new Set(BRANDS.map(([, bn]) => bn)).size).toBe(BRANDS.length);
  });

  it('keeps each language in its own script and short enough to print', () => {
    for (const [en, bn] of BRANDS) {
      expect(en).toMatch(/^[A-Za-z ]+$/);
      expect(en.length).toBeLessThanOrEqual(22);
      expect(bn).toMatch(/^[\u0980-\u09ff\u200c\u200d ]+$/);
      expect([...bn].length).toBeLessThanOrEqual(24);
    }
  });

  it('prints the same label for the same seed', () => {
    expect(makeLabel('abc123')).toEqual(makeLabel('abc123'));
    expect(makeLabel(7)).toEqual(makeLabel(7));
  });

  it('varies names, inks, rays and poses across seeds', () => {
    const labels = Array.from({ length: 600 }, (_, i) => makeLabel(i));
    expect(new Set(labels.map((l) => l.brand)).size).toBe(BRANDS.length);
    expect(new Set(labels.map((l) => l.scheme)).size).toBe(SCHEMES.length);
    expect(new Set(labels.map((l) => l.rays)).size).toBe(RAY_COUNTS.length);
    expect(new Set(labels.map((l) => l.pose)).size).toBe(POSES.length);
  });
});

describe('messages sent to a friend', () => {
  it.each([...TAUNTS.en, ...TAUNTS.bn])('plainly a game: %s', (text) => expect(text).toMatch(/game|Pass the Bomb|গেম/));
});
