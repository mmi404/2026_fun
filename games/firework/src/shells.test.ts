import { describe, expect, it } from 'vitest';
import { inkColor, inkCount } from './colour';
import { INKS, ORANGE } from './palette';
import { PLATES } from './plates';
import { design } from './shells/designs';
import { isTestHost } from './testing';
import { burstState, LIFE, STILL_LIFE } from './timeline';

describe('shells', () => {
  it('has eight different drawings that stay inside their sprites', () => {
    const seen = new Set<string>();
    for (const key of PLATES) {
      const { marks, section } = design(key);
      expect(marks.length).toBeGreaterThan(30);
      expect(section.length).toBeGreaterThan(1);
      for (const [x, y] of marks.flatMap((m) => m.pts)) {
        expect(Math.abs(x)).toBeLessThan(1.18);
        expect(Math.abs(y)).toBeLessThan(1.18);
      }
      expect(marks.some((m) => m.layer === 0)).toBe(true);
      seen.add(JSON.stringify(marks.slice(0, 5)));
    }
    expect(seen.size).toBe(8);
  });

  it('draws the same shell every time', () => {
    expect(design('leaves')).toBe(design('leaves'));
  });
});

describe('colour rule', () => {
  it('is ember orange only at the start', () => {
    for (let ink = 0; ink < 4; ink++) expect(inkColor(ink, 0)).toBe(ORANGE);
    expect(inkCount(0)).toBe(1);
    // the second zone, one step west, still burns orange
    expect(inkCount(1 / 36)).toBe(1);
  });
  it('gains inks as midnight travels, and never loses one', () => {
    let last = 0;
    for (let t = 0; t <= 1; t += 0.01) {
      expect(inkCount(t)).toBeGreaterThanOrEqual(last);
      last = inkCount(t);
    }
    expect([0, 1, 2, 3].map((i) => inkColor(i, 1))).toEqual([...INKS]);
  });
});

describe('timeline', () => {
  it('rises, opens, hangs and fades', () => {
    expect(burstState(0).rise).toBe(0);
    expect(burstState(0.5).layers.every((l) => l.alpha === 0)).toBe(true);
    expect(burstState(3).layers.every((l) => l.alpha === 1 && l.scale === 1)).toBe(true);
    expect(burstState(LIFE).done).toBe(true);
    expect(burstState(LIFE - 0.01).layers[0]!.alpha).toBeLessThan(0.02);
  });

  // No strobing: ink only ever appears once and leaves once, and never suddenly.
  it.each([false, true])('never flashes (still: %s)', (still) => {
    const life = still ? STILL_LIFE : LIFE;
    let previous = 0;
    let falling = false;
    for (let age = 0; age <= life; age += 1 / 60) {
      const { alpha } = burstState(age, still).layers[0]!;
      expect(Math.abs(alpha - previous)).toBeLessThan(0.06);
      if (alpha < previous) falling = true;
      if (falling) expect(alpha).toBeLessThanOrEqual(previous + 1e-9);
      previous = alpha;
    }
  });

  it('moves nothing with reduced motion', () => {
    for (let age = 0; age < STILL_LIFE; age += 0.25) {
      const state = burstState(age, true);
      expect(state.rise).toBeNull();
      expect(state.sag).toBe(0);
      expect(state.layers.every((l) => l.scale === 1)).toBe(true);
    }
  });
});

describe('test overrides', () => {
  it('are refused on a live host', () => {
    expect(isTestHost('firework.example.com', false)).toBe(false);
    expect(isTestHost('localhost', false)).toBe(true);
  });
});
