/** When midnight of New Year 2027 reaches each part of the world. Pure: the caller brings the time. */
import { type Zone, ZONES } from './zones';

/** 2027-01-01 00:00 read as if it were UTC; subtract a zone's offset to get its true instant. */
export const NEW_YEAR = Date.UTC(2027, 0, 1);

export type OffsetLookup = (timeZone: string, instant: number) => number | null;

/** Minutes east of UTC that a zone is at that instant, or null if this browser does not know it. */
export const offsetAt: OffsetLookup = (timeZone, instant) => {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    }).formatToParts(instant);
    const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)!.value);
    const wall = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
    return Math.round((wall - instant) / 60000);
  } catch {
    return null;
  }
};

export interface Midnight extends Zone {
  /** The instant, in ms since the epoch. */
  at: number;
}

/** East to west. Offsets come from the browser's time-zone data, or the hand list if it has none. */
export function midnights(lookup: OffsetLookup = offsetAt, zones: readonly Zone[] = ZONES): Midnight[] {
  return zones
    .map((zone) => {
      const offset = lookup(zone.zone, NEW_YEAR - zone.offset * 60000) ?? zone.offset;
      return { ...zone, offset, at: NEW_YEAR - offset * 60000 };
    })
    .sort((a, b) => a.at - b.at);
}

/** The next midnight still to come, or null once it has gone all the way round. */
export const nextMidnight = (now: number, list: Midnight[]): Midnight | null => list.find((m) => m.at > now) ?? null;

export const passedCount = (now: number, list: Midnight[]): number => list.filter((m) => m.at <= now).length;

/** Where midnight has most recently arrived, or null before the first. */
export const latestMidnight = (now: number, list: Midnight[]): Midnight | null =>
  list[passedCount(now, list) - 1] ?? null;

/** Share of the world's time zones already in 2027, 0..1. A count of zones, not of people. */
export const zoneShare = (now: number, list: Midnight[]): number => passedCount(now, list) / list.length;

/** For the colour rule: 0 until midnight has left its first zone, 1 once it has reached the last. */
export const travelAt = (now: number, list: Midnight[]): number =>
  Math.max(0, passedCount(now, list) - 1) / (list.length - 1);

export type Phase = 'before' | 'running' | 'after';

export function phaseAt(now: number, list: Midnight[]): Phase {
  if (now < list[0]!.at) return 'before';
  return now < list.at(-1)!.at ? 'running' : 'after';
}

/** The instant of the viewer's own midnight, whatever their zone, listed or not. */
export function viewerMidnight(
  timeZone: string,
  fallbackOffset = -new Date(NEW_YEAR).getTimezoneOffset(),
  lookup: OffsetLookup = offsetAt,
): number {
  let offset = lookup(timeZone, NEW_YEAR) ?? fallbackOffset;
  // the offset at midnight itself may differ from the one at midnight UTC
  offset = lookup(timeZone, NEW_YEAR - offset * 60000) ?? offset;
  return NEW_YEAR - offset * 60000;
}

/** "2d 03:04:05"; rounds up, so it reads zero only when the moment has come. */
export function countdownText(ms: number, dayUnit: string): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(total / 86400);
  const two = (n: number) => String(n).padStart(2, '0');
  const clock = [Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60].map(two).join(':');
  return days ? `${days}${dayUnit} ${clock}` : clock;
}

/** "+5:45", "−3:30", "0". */
export function offsetText(minutes: number): string {
  const m = Math.abs(minutes);
  const rest = m % 60 ? `:${String(m % 60).padStart(2, '0')}` : '';
  return `${minutes > 0 ? '+' : minutes < 0 ? '−' : '±'}${Math.floor(m / 60)}${rest}`;
}
