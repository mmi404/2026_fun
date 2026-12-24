/** What the date does: the black edge narrows, and one line on the front page changes its words. */

export const MOURNING_DAYS = 30;

/** The reader's own calendar date, as yyyy-mm-dd. */
export function today(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** Whole calendar days from one date to another; hours and clock changes never come into it. */
const days = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/** 1 until the day of the death, then a little less each day, 0 once mourning is over. */
export function borderWidth(died: string, now = new Date()): number {
  const passed = days(died, today(now));
  return Math.round(Math.min(1, Math.max(0, 1 - passed / MOURNING_DAYS)) * 1000) / 1000;
}

/** 8 and 12 January 2027 are the two days on which resolutions are said to be given up. */
export function season(now = new Date()): 'seasonBefore' | 'seasonEighth' | 'seasonTwelfth' | 'seasonAfter' {
  const date = today(now);
  if (date < '2027-01-08') return 'seasonBefore';
  if (date < '2027-01-12') return 'seasonEighth';
  return date < '2027-02-01' ? 'seasonTwelfth' : 'seasonAfter';
}
