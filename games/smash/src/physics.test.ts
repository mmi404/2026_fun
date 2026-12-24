import { describe, expect, it } from 'vitest';
import { seededRandom } from '../../../shared/random';
import { burst } from './burst';
import { advance, corners, createWorld, SETTLE_BY, type World } from './physics';
import { outline } from './shape';
import { shatter } from './shatter';

/** A break on a phone-sized ledge, as the page sets it up. */
function breakBottle(seed: number, power: number, gentle = false, width = 320): World {
  const rand = seededRandom(seed);
  const hit = { x: -20, y: 170 };
  const world = createWorld({ left: 29, right: width - 29, top: 10, floor: 400 }, gentle ? 600 : 2400);
  const pieces = shatter(outline, hit, 27 + power * 18, rand);
  world.bodies = burst(pieces, (q) => ({ x: width / 2 + q.x * 0.9, y: 130 + q.y * 0.9 }), hit, power, rand, gentle);
  return world;
}

const run = (world: World, seconds: number, frame = 1 / 60) => {
  for (let t = 0; t < seconds; t += frame) advance(world, frame);
};

describe('falling glass', () => {
  it('stays on the field every frame and lies still within 2.5 seconds', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const gentle = seed % 10 === 0;
      const world = breakBottle(seed, (seed % 5) / 4, gentle);
      // counted rather than asserted corner by corner, which is far too slow
      const out: string[] = [];
      for (let frame = 0; frame < (SETTLE_BY + 0.05) * 60; frame++) {
        advance(world, 1 / 60);
        for (const body of world.bodies) {
          for (const q of corners(body)) {
            const gone =
              q.x < world.left - 0.6 || q.x > world.right + 0.6 || q.y > world.floor + 0.6 || q.y < world.top - 40;
            if (gone) out.push(`frame ${frame}: ${q.x.toFixed(1)},${q.y.toFixed(1)}`);
          }
        }
      }
      expect(out.slice(0, 3), `seed ${seed}`).toEqual([]);
      expect(world.bodies.filter((b) => b.state !== 'resting'), `seed ${seed}`).toEqual([]);
    }
  });

  it('never stirs again once at rest', () => {
    const world = breakBottle(4, 1);
    run(world, 2.6);
    const still = JSON.stringify(world.bodies);
    expect(advance(world, 1 / 60)).toBe(false);
    run(world, 2);
    expect(JSON.stringify(world.bodies)).toBe(still);
  });

  it('gives the same pile for the same seed, at 60 or 120 frames a second', () => {
    const a = breakBottle(9, 0.8);
    const b = breakBottle(9, 0.8);
    run(a, 2.6);
    run(b, 2.6, 1 / 120);
    expect(b.bodies).toEqual(a.bodies);
  });

  it('heaps the glass up, but not past the cap', () => {
    const world = breakBottle(2, 0.5);
    run(world, 2.6);
    expect(Math.max(...world.heap)).toBeGreaterThan(10);
    expect(Math.max(...world.heap)).toBeLessThanOrEqual(46);
  });
});
