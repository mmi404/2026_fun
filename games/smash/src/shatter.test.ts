import { describe, expect, it } from 'vitest';
import { seededRandom } from '../../../shared/random';
import { area, inside, type Pt } from './geom';
import { HALF, outline, TALL } from './shape';
import { MAX_SHARDS, MIN_SHARDS, SHARD_AREA, shatter } from './shatter';

const whole = area(outline);

/** Deterministic cases: strikes all over the bottle, weak to strong. */
const cases = Array.from({ length: 200 }, (_, seed) => {
  const rand = seededRandom(seed);
  let hit: Pt;
  do hit = { x: (rand() - 0.5) * 2 * HALF, y: rand() * TALL };
  while (!inside(hit, outline));
  return { seed, hit, wanted: 27 + rand() * 18, rand };
});

describe('breaking the outline', () => {
  it('always leaves 25 to 45 shards that add up to the whole bottle', () => {
    for (const { seed, hit, wanted, rand } of cases) {
      const pieces = shatter(outline, hit, wanted, rand);
      const shards = pieces.filter((p) => p.area >= SHARD_AREA).length;
      expect(shards, `seed ${seed}`).toBeGreaterThanOrEqual(MIN_SHARDS);
      expect(shards, `seed ${seed}`).toBeLessThanOrEqual(MAX_SHARDS);
      const sum = pieces.reduce((s, p) => s + p.area, 0);
      expect(Math.abs(sum - whole), `seed ${seed}`).toBeLessThan(0.01);
    }
  });

  it('has no gaps and no overlaps: every point of the glass is in exactly one piece', () => {
    for (const { seed, hit, wanted, rand } of cases.slice(0, 25)) {
      const pieces = shatter(outline, hit, wanted, rand);
      const probe = seededRandom(seed + 1000);
      for (let i = 0; i < 800; i++) {
        const q = { x: (probe() - 0.5) * 2 * HALF, y: probe() * TALL };
        if (!inside(q, outline)) continue;
        expect(pieces.filter((p) => inside(q, p.points)).length, `seed ${seed} at ${q.x},${q.y}`).toBe(1);
      }
    }
  });

  it('breaks the same way for the same seed', () => {
    const once = () => shatter(outline, { x: 5, y: 180 }, 34, seededRandom(3));
    expect(once()).toEqual(once());
  });
});
