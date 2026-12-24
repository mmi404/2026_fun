import { describe, expect, it } from 'vitest';
import { isNightHour, localDigits, PLATES, plateFromSearch, swipeStep, turnTo } from './plates';
import { strings } from './strings';

describe('plates', () => {
  it('wraps both ways', () => {
    expect(turnTo(0, -1)).toBe(PLATES.length - 1);
    expect(turnTo(PLATES.length - 1, 1)).toBe(0);
  });
  it('turns on a sideways drag only', () => {
    expect(swipeStep(-80, 5)).toBe(1);
    expect(swipeStep(80, 5)).toBe(-1);
    expect(swipeStep(10, 0)).toBe(0);
    expect(swipeStep(50, 90)).toBe(0);
  });
  it('reads ?plate= safely', () => {
    expect(plateFromSearch('?plate=3')).toBe(2);
    expect(plateFromSearch('?plate=99')).toBe(0);
    expect(plateFromSearch('?plate=x')).toBe(0);
  });
  it('writes Bangla digits', () => expect(localDigits('12:05', 'bn')).toBe('১২:০৫'));
  it('is night in the evening', () => {
    expect([17, 18, 23, 5, 6].map(isNightHour)).toEqual([false, true, true, true, false]);
  });
  it('has a name and note for every plate in both languages, with no Latin in Bangla', () => {
    for (const lang of ['en', 'bn'] as const)
      for (const key of PLATES) {
        expect(strings[lang][key]).toBeTruthy();
        expect(strings[lang][`${key}Note`]).toBeTruthy();
      }
    // the rehearsal mark is written in both on purpose
    const { rehearsal: _, ...bangla } = strings.bn;
    for (const value of Object.values(bangla)) expect(value.replace(/\{\w+\}/g, '')).not.toMatch(/[A-Za-z]/);
  });
});
