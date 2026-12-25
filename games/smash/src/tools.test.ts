import { expect, test } from 'vitest';
import { after, falling, raised, TOOLS } from './tools';

for (const tool of TOOLS) {
  test(`${tool}: comes from where it was raised and lands exactly on the mark`, () => {
    for (const from of [0, 0.4, 1]) {
      expect(falling(tool, from, 0)).toEqual(raised(tool, from));
      const hit = falling(tool, from, 1);
      expect(Math.hypot(hit.x, hit.y)).toBeLessThan(0.01);
      const held = after(tool, 0, 100)!;
      expect(held.turn).toBeCloseTo(hit.turn);
      expect(Math.hypot(held.x, held.y)).toBeLessThan(0.01);
    }
    // the longer it is held, the further back it goes
    const far = [0, 0.5, 1].map((k) => Math.hypot(raised(tool, k).x, raised(tool, k).y));
    expect(far).toEqual([...far].sort((a, b) => a - b));
    expect(after(tool, 100 + 240, 100)).toBeUndefined();
  });
}
