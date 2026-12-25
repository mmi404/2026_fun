import { expect, test } from 'vitest';
import { seededRandom } from '../../../../shared/random';
import { centroid } from '../geom';
import type { Art } from './types';
import { tv } from './tv';

test('no piece of the case is twisted: each one balances inside itself', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const parts = tv.parts({ x: -30, y: 150 }, 0.8, seededRandom(seed), {} as Art, { words: '', year: '2026', font: '' });
    for (const { points } of parts) {
      const c = centroid(points);
      const xs = points.map((q) => q.x);
      const ys = points.map((q) => q.y);
      expect(c.x).toBeGreaterThan(Math.min(...xs));
      expect(c.x).toBeLessThan(Math.max(...xs));
      expect(c.y).toBeGreaterThan(Math.min(...ys));
      expect(c.y).toBeLessThan(Math.max(...ys));
    }
  }
});
