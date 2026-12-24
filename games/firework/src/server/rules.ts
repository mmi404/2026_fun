/**
 * What an order may say and which midnight it opens at. Used by the server and the page, so it
 * must stay free of anything that needs a browser.
 */
import { NEW_YEAR } from '../midnight/midnight';
import { ZONES } from '../midnight/zones';

/** The order of the plates in the book. */
export const SHELLS = [
  'chrysanthemum',
  'willow',
  'ring',
  'twins',
  'leaves',
  'comet',
  'seeds',
  'lantern',
] as const;

/** The preset messages. Their words are in messages.ts. Append only: the server stores positions. */
export const MESSAGES = [
  'sleep',
  'madeit',
  'absent',
  'calendar',
  'mother',
  'gentle',
  'friends',
  'inbox',
  'longway',
  'plant',
  'seat',
  'stayed',
] as const;

export type ShellId = (typeof SHELLS)[number];
export type MessageId = (typeof MESSAGES)[number];

/** A zone's list is frozen, and takes no more orders, this long before its midnight. */
export const FREEZE_MS = 120_000;
/** The most shells sent to be drawn. */
export const DRAW_MAX = 60;

/** A zone's id is its offset from UTC in minutes. East to west, so also in order of midnight. */
export const ZONE_IDS: readonly number[] = ZONES.map((z) => z.offset);

export const isZone = (value: unknown): value is number => typeof value === 'number' && ZONE_IDS.includes(value);

export const midnightOf = (zone: number): number => NEW_YEAR - zone * 60_000;

/** The nearest listed zone: nothing finer than this ever leaves the phone. */
export const nearestZone = (offset: number): number =>
  ZONE_IDS.reduce((best, zone) => (Math.abs(zone - offset) < Math.abs(best - offset) ? zone : best));

export const isFrozen = (zone: number, now: number): boolean => midnightOf(zone) - now < FREEZE_MS;

/** The chosen zone, or the next midnight after it that still takes orders; null once all are shut. */
export function openZone(chosen: number, now: number): number | null {
  return ZONE_IDS.find((zone) => zone <= chosen && !isFrozen(zone, now)) ?? null;
}

export interface Ordered {
  number: number;
  shell: ShellId;
  message: MessageId;
  zone: number;
  /** A device's second order is answered with its first. */
  repeat: boolean;
}

/** One drawn firework: order number, position in SHELLS, position in MESSAGES. */
export type Drawn = [number: number, shell: number, message: number];

export interface FrozenSky {
  zone: number;
  frozen: true;
  total: number;
  /** How many of each shell and each message, in list order. */
  shells: number[];
  messages: number[];
  /** At most DRAW_MAX of them. */
  draw: Drawn[];
}

export type SkyReply = FrozenSky | { zone: number; frozen: false; total: number };
