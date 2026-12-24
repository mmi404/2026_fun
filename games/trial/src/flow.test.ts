import { describe, expect, it } from 'vitest';
import { MAX_LENGTH, TIMELINE, next, runningOut } from './flow';

describe('flow', () => {
  it('runs a hearing to its verdict', () => {
    expect(next('start', 'open')).toBe('confess');
    expect(next('confess', 'submit', 'verdict')).toBe('hearing');
    expect(next('hearing', 'finish')).toBe('verdict');
    expect(next('verdict', 'again')).toBe('confess');
  });

  it('never gives a serious confession a hearing', () => {
    expect(next('confess', 'submit', 'serious')).toBe('serious');
    expect(next('serious', 'finish')).toBe('serious');
    expect(next('serious', 'again')).toBe('confess');
  });

  it('ignores steps out of turn and goes back from anywhere', () => {
    expect(next('confess', 'submit')).toBe('confess');
    expect(next('start', 'finish')).toBe('start');
    for (const screen of ['confess', 'hearing', 'verdict', 'serious'] as const) expect(next(screen, 'back')).toBe('start');
  });

  it('warns near the end of the paper and finishes in under ten seconds', () => {
    expect(runningOut(MAX_LENGTH - 26)).toBe(false);
    expect(runningOut(MAX_LENGTH - 25)).toBe(true);
    const times = Object.values(TIMELINE);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(TIMELINE.done).toBeLessThanOrEqual(10_000);
  });
});
