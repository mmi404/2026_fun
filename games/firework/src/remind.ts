/**
 * The reminder: a calendar file made on the phone, or a Google Calendar link for phones that will
 * not open one. Both carry the midnight as a UTC instant, so any phone shows it in its own time.
 */

/** How long the entry lasts, and how long before it the alarm sounds. */
const LENGTH_MS = 15 * 60_000;
export const ALARM_MINUTES = 5;

export interface Reminder {
  /** The chosen zone's midnight, ms since the epoch. */
  at: number;
  /** The zone's id, so that adding twice makes one entry. */
  zone: number;
  title: string;
  note: string;
  /** The site's address, or nothing if none is set. */
  url: string;
}

/** 20261231T180000Z */
export const stamp = (ms: number): string => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');

/** TEXT values: backslash, semicolon, comma and line breaks are escaped (RFC 5545, 3.3.11). */
export const escapeText = (text: string): string =>
  text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n');

/**
 * No line longer than 75 octets; the rest goes on lines that begin with a space. Cut between
 * characters, never inside one, so Bangla's three-byte letters stay whole (RFC 5545, 3.1).
 */
export function fold(line: string): string {
  const encoder = new TextEncoder();
  let out = '';
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      out += '\r\n ';
      size = 1;
    }
    out += char;
    size += bytes;
  }
  return out;
}

export function ics({ at, zone, title, note, url }: Reminder, now: number): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//fun2026//One Global Firework//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:firework-2027-${zone}@fun2026`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(at)}`,
    `DTEND:${stamp(at + LENGTH_MS)}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(url ? `${note}\n${url}` : note)}`,
    ...(url ? [`URL:${url}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(title)}`,
    `TRIGGER:-PT${ALARM_MINUTES}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n');
}

/** Nothing but the title, the time and the site's address, and nothing until it is tapped. */
export function googleLink({ at, title, url }: Reminder): string {
  const query = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(at)}/${stamp(at + LENGTH_MS)}` });
  if (url) query.set('details', url);
  return `https://calendar.google.com/calendar/render?${query}`;
}

/** Hands a file made on the phone to the phone. */
export function download(name: string, blob: Blob): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
