import type { ShellKey } from './strings';

/** The order of the plates in the book. */
export const PLATES: readonly ShellKey[] = [
  'chrysanthemum',
  'willow',
  'ring',
  'twins',
  'leaves',
  'comet',
  'seeds',
  'lantern',
];

/** Turning wraps round, like leafing past the last page back to the first. */
export const turnTo = (index: number, step: number, count = PLATES.length): number =>
  (((index + step) % count) + count) % count;

/** A sideways drag turns the page; a scroll or a tap does not. +1 is forward. */
export function swipeStep(dx: number, dy: number, min = 40): -1 | 0 | 1 {
  if (Math.abs(dx) < min || Math.abs(dx) < Math.abs(dy) * 1.3) return 0;
  return dx < 0 ? 1 : -1;
}

export function plateFromSearch(search: string): number {
  const n = Number(new URLSearchParams(search).get('plate'));
  return Number.isInteger(n) && n >= 1 && n <= PLATES.length ? n - 1 : 0;
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const localDigits = (text: string | number, lang: 'en' | 'bn'): string =>
  lang === 'bn' ? String(text).replace(/\d/g, (d) => BN_DIGITS[Number(d)]!) : String(text);

/** Paper by day, sky from six in the evening to six in the morning. */
export const isNightHour = (hour: number): boolean => hour >= 18 || hour < 6;
