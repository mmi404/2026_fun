import { describe, expect, it } from 'vitest';
import { borderPath, burnPoint } from './border';

describe('the burning border', () => {
  it('starts and ends at the top centre', () => {
    expect(burnPoint(360, 740, 0)).toEqual({ x: 180, y: 10 });
    expect(burnPoint(360, 740, 1)).toEqual({ x: 180, y: 10 });
    expect(borderPath(360, 740).startsWith('M180 10H350')).toBe(true);
  });

  it('goes clockwise: right side first, bottom half way, left side last', () => {
    expect(burnPoint(360, 740, 0.3).x).toBe(350);
    const half = burnPoint(360, 740, 0.5);
    expect(half.y).toBe(730);
    expect(half.x).toBeCloseTo(180, 0);
    expect(burnPoint(360, 740, 0.7).x).toBe(10);
  });

  it('clamps values outside 0 to 1', () => {
    expect(burnPoint(360, 740, -3)).toEqual(burnPoint(360, 740, 0));
    expect(burnPoint(360, 740, 7)).toEqual(burnPoint(360, 740, 1));
    expect(burnPoint(360, 740, Number.NaN)).toEqual(burnPoint(360, 740, 0));
  });
});
