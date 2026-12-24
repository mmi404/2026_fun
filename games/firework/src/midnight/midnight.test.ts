import { describe, expect, it } from 'vitest';
import { createClock, offsetFrom, pretendStart, sampleFromHeaders } from './clock';
import {
  countdownText,
  latestMidnight,
  midnights,
  NEW_YEAR,
  nextMidnight,
  offsetAt,
  offsetText,
  passedCount,
  phaseAt,
  travelAt,
  viewerMidnight,
  zoneShare,
} from './midnight';
import { ZONES } from './zones';

const list = midnights();
const utc = (s: string) => Date.parse(`${s}Z`);
const HAND = [
  14, 13.75, 13, 12, 11, 10.5, 10, 9.5, 9, 8.75, 8, 7, 6.5, 6, 5.75, 5.5, 5, 4.5, 4, 3.5, 3, 2, 1, 0, -1, -2, -3, -3.5, -4, -5,
  -6, -7, -8, -9, -9.5, -10, -11,
];

describe('the zones', () => {
  it('lists every offset once, east to west', () => {
    expect(ZONES.map((z) => z.offset / 60)).toEqual(HAND);
  });

  it('agrees with the time-zone data for each listed place on that night', () => {
    for (const zone of ZONES) expect([zone.zone, offsetAt(zone.zone, NEW_YEAR - zone.offset * 60000)]).toEqual([zone.zone, zone.offset]);
  });

  it('misses no offset that any known zone uses (bar uninhabited UTC−12)', () => {
    const used = new Set(Intl.supportedValuesOf('timeZone').map((z) => offsetAt(z, utc('2026-12-31T12:00:00'))! / 60));
    used.delete(-12);
    expect([...used].sort((a, b) => b - a)).toEqual(HAND);
  });

  it('names places in both languages, with no Latin letters in Bangla', () => {
    for (const zone of ZONES) {
      expect(zone.en.length).toBe(zone.bn.length);
      expect(zone.bn.join()).not.toMatch(/[A-Za-z]/);
    }
    expect(ZONES.find((z) => z.offset === 360)!.en[0]).toBe('Dhaka');
  });

  it('falls back to the hand list in a browser that knows no zones', () => {
    expect(midnights(() => null)).toEqual(list);
  });
});

describe('the night', () => {
  it('starts, passes Dhaka and ends when it should', () => {
    expect(list[0]!.at).toBe(utc('2026-12-31T10:00:00'));
    expect(list.find((m) => m.zone === 'Asia/Dhaka')!.at).toBe(utc('2026-12-31T18:00:00'));
    expect(list.at(-1)!.at).toBe(utc('2027-01-01T11:00:00'));
  });

  it('steps through every zone with a fake clock', () => {
    list.forEach((m, i) => {
      expect(nextMidnight(m.at - 1, list)).toBe(m);
      expect(passedCount(m.at - 1, list)).toBe(i);
      expect(latestMidnight(m.at, list)).toBe(m);
      expect(nextMidnight(m.at, list)).toBe(list[i + 1] ?? null);
      expect(zoneShare(m.at, list)).toBe((i + 1) / 37);
      expect(travelAt(m.at, list)).toBe(i / 36);
    });
  });

  it('knows before, running and after', () => {
    expect(phaseAt(list[0]!.at - 1, list)).toBe('before');
    expect(phaseAt(list[0]!.at, list)).toBe('running');
    expect(phaseAt(list.at(-1)!.at - 1, list)).toBe('running');
    expect(phaseAt(list.at(-1)!.at, list)).toBe('after');
    const later = utc('2027-03-01T00:00:00');
    expect([nextMidnight(later, list), travelAt(later, list), zoneShare(later, list)]).toEqual([null, 1, 1]);
    expect(latestMidnight(utc('2026-12-25T00:00:00'), list)).toBeNull();
  });

  it('finds the viewer’s own midnight, even from odd zones', () => {
    expect(viewerMidnight('Asia/Dhaka')).toBe(utc('2026-12-31T18:00:00'));
    expect(viewerMidnight('Asia/Kathmandu')).toBe(utc('2026-12-31T18:15:00'));
    expect(viewerMidnight('Pacific/Chatham')).toBe(utc('2026-12-31T10:15:00'));
    expect(viewerMidnight('Australia/Lord_Howe')).toBe(utc('2026-12-31T13:00:00'));
    // no inhabitants, but a phone can still be set to it
    expect(viewerMidnight('Etc/GMT+12')).toBe(utc('2027-01-01T12:00:00'));
    expect(viewerMidnight('Not/AZone', 330)).toBe(utc('2026-12-31T18:30:00'));
  });

  it('writes countdowns and offsets', () => {
    expect(countdownText(90_061_000, 'd ')).toBe('1d  01:01:01');
    expect(countdownText(500, 'd')).toBe('00:00:01');
    expect(countdownText(-5, 'd')).toBe('00:00:00');
    expect([345, -210, 840, 0].map(offsetText)).toEqual(['+5:45', '−3:30', '+14', '±0']);
  });
});

describe('a wrong phone clock', () => {
  const truth = utc('2026-12-31T17:59:00');

  it('is corrected from a server sample, allowing for the round trip', () => {
    for (const wrong of [-3 * 86_400_000, -90_000, 3_600_000]) {
      let real = truth;
      const clock = createClock(() => real + wrong);
      const sent = real + wrong;
      real += 400;
      const server = truth + 200;
      expect(clock.addSample({ sent, received: real + wrong, server })).toBe(true);
      expect(clock.now()).toBe(real);
    }
  });

  it('keeps the quickest sample and ignores useless ones', () => {
    const clock = createClock(() => 0);
    clock.addSample({ sent: 0, received: 100, server: 5050 });
    expect(clock.addSample({ sent: 0, received: 3000, server: 99_000 })).toBe(false);
    expect(clock.addSample({ sent: 10, received: 0, server: 99_000 })).toBe(false);
    expect(clock.addSample({ sent: 0, received: 20, server: Number.NaN })).toBe(false);
    expect(clock.offset).toBe(5000);
    expect(offsetFrom({ sent: 100, received: 300, server: 200 })).toBe(0);
  });

  it('leaves a nearly right clock alone', () => {
    const clock = createClock(() => 0, 3000);
    clock.addSample({ sent: 0, received: 100, server: 1500 });
    expect(clock.offset).toBe(0);
  });

  it('reads the Date and Age headers', () => {
    const headers = new Headers({ date: 'Thu, 31 Dec 2026 17:59:00 GMT', age: '30' });
    expect(sampleFromHeaders(headers, 1, 2)).toEqual({ sent: 1, received: 2, server: truth + 30_500 });
    expect(sampleFromHeaders(new Headers(), 1, 2)).toBeNull();
  });

  it('accepts a pretend start time, with or without an escaped plus', () => {
    const at = utc('2026-12-31T18:00:00');
    expect(pretendStart('?now=2027-01-01T00:00:00+06:00')).toBe(at);
    expect(pretendStart('?now=2027-01-01T00:00:00%2B06:00')).toBe(at);
    expect(pretendStart('?now=soon')).toBeNull();
    expect(pretendStart('')).toBeNull();
  });
});
