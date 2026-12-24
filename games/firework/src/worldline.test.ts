import { describe, expect, it } from 'vitest';
import { midnights } from './midnight/midnight';
import { worldText } from './worldline';

const list = midnights();
const at = (s: string) => ({ now: Date.parse(`${s}Z`), list, mine: Date.parse('2026-12-31T18:00:00Z') });

describe('the world line words', () => {
  it('before, running and after', () => {
    expect(worldText(at('2026-12-30T10:00:00'), 'en')).toEqual({
      head: 'First midnight: Kiritimati (UTC+14)',
      next: 'It strikes in 1d 00:00:00',
      mine: 'Yours in 1d 08:00:00',
      share: '0 of 37 time zones in 2027',
    });
    const dhaka = worldText(at('2026-12-31T18:00:00'), 'en');
    expect(dhaka.head).toBe('Midnight in Dhaka · Thimphu (UTC+6)');
    expect(dhaka.next).toBe('Next, Kathmandu in 00:15:00');
    expect(dhaka.mine).toBe('You are in 2027');
    expect(dhaka.share).toBe('14 of 37 time zones in 2027');
    const after = worldText(at('2027-01-02T00:00:00'), 'en');
    expect(after.head).toBe('Midnight has gone all the way round.');
    expect(after.next).toBe('Last of all came Pago Pago (UTC−11)');
  });

  it('has no Latin letters or figures in Bangla', () => {
    for (const time of ['2026-12-30T10:00:00', '2026-12-31T18:00:01', '2027-01-02T00:00:00'])
      for (const line of Object.values(worldText(at(time), 'bn'))) expect(line).not.toMatch(/[A-Za-z0-9{}]/);
  });
});
