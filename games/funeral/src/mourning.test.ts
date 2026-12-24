import { afterEach, describe, expect, it } from 'vitest';
import { borderWidth, MOURNING_DAYS, season } from './mourning';

const zone = process.env.TZ;
afterEach(() => void (process.env.TZ = zone));

const at = (day: number, hour: number) => new Date(2027, 0, day, hour, 30);

describe.each(['UTC', 'Asia/Dhaka', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Australia/Lord_Howe'])('in %s', (tz) => {
  it('is wide up to the death, narrows every day for thirty, then stays narrow', () => {
    process.env.TZ = tz;
    for (const hour of [0, 12, 23]) {
      for (const day of [-40, -1, 1, 8]) expect(borderWidth('2027-01-08', at(day, hour))).toBe(1);
      const widths = Array.from({ length: MOURNING_DAYS + 1 }, (_, n) => borderWidth('2027-01-08', at(8 + n, hour)));
      for (let n = 1; n < widths.length; n++) expect(widths[n]).toBeLessThan(widths[n - 1]!);
      expect([widths[0], widths[15], widths[30]]).toEqual([1, 0.5, 0]);
      expect(borderWidth('2027-01-08', at(400, hour))).toBe(0);
    }
  });
  it('changes the front page line on the two days resolutions are given up', () => {
    process.env.TZ = tz;
    expect([1, 7, 8, 11, 12, 31, 32].map((day) => season(at(day, 0)))).toEqual([
      'seasonBefore', 'seasonBefore', 'seasonEighth', 'seasonEighth', 'seasonTwelfth', 'seasonTwelfth', 'seasonAfter',
    ]);
  });
});
