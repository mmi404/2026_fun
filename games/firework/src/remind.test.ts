import { describe, expect, test } from 'vitest';
import { midnightOf } from './server/rules';
import { escapeText, fold, googleLink, ics, type Reminder, stamp } from './remind';
import { strings } from './strings';

const bytes = (s: string) => new TextEncoder().encode(s).length;
const unfold = (s: string) => s.replace(/\r\n /g, '');

const event = (lang: 'en' | 'bn', zone = 360, url = 'https://fun.example.dev/firework/'): Reminder => ({
  at: midnightOf(zone),
  zone,
  title: strings[lang].eventTitle.replace('{place}', lang === 'bn' ? 'ঢাকা' : 'Dhaka'),
  note: strings[lang].eventNote,
  url,
});
const NOW = Date.parse('2026-12-30T10:11:12Z');

describe('the calendar file', () => {
  test('the instant is the chosen zone’s midnight in UTC', () => {
    expect(stamp(midnightOf(360))).toBe('20261231T180000Z');
    expect(stamp(midnightOf(345))).toBe('20261231T181500Z');
    expect(stamp(midnightOf(-660))).toBe('20270101T110000Z');
    expect(stamp(midnightOf(840))).toBe('20261231T100000Z');
  });

  test.each(['en', 'bn'] as const)('%s: whole, folded, escaped, with an alarm five minutes before', (lang) => {
    const reminder = event(lang);
    const file = ics(reminder, NOW);
    expect(file.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true);
    // every break is CRLF, and no line is over 75 octets or cuts a character
    expect(file.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    for (const line of file.split('\r\n')) {
      expect(bytes(line)).toBeLessThanOrEqual(75);
      expect(line).not.toContain('�');
    }
    const whole = unfold(file);
    expect(whole).toContain('DTSTART:20261231T180000Z\r\n');
    expect(whole).toContain('DTEND:20261231T181500Z\r\n');
    expect(whole).toContain('DTSTAMP:20261230T101112Z\r\n');
    expect(whole).toContain(`SUMMARY:${escapeText(reminder.title)}\r\n`);
    expect(whole).toContain(`DESCRIPTION:${escapeText(`${reminder.note}\n${reminder.url}`)}\r\n`);
    expect(whole).toContain('URL:https://fun.example.dev/firework/\r\n');
    expect(whole).toMatch(/BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:.+\r\nTRIGGER:-PT5M\r\nEND:VALARM/);
  });

  test('no address set: no link back', () => {
    const file = unfold(ics(event('en', 360, ''), NOW));
    expect(file).not.toMatch(/http|URL:/);
  });

  test('escaping and folding', () => {
    expect(escapeText('a\\b;c,d\ne\r\nf')).toBe('a\\\\b\\;c\\,d\\ne\\nf');
    const long = 'SUMMARY:' + 'মাঝরাত '.repeat(30);
    const folded = fold(long);
    expect(folded.split('\r\n').length).toBeGreaterThan(3);
    expect(unfold(folded)).toBe(long);
    for (const line of folded.split('\r\n')) expect(bytes(line)).toBeLessThanOrEqual(75);
    expect(fold('x'.repeat(75))).not.toContain('\r\n');
    expect(fold('x'.repeat(76))).toBe(`${'x'.repeat(75)}\r\n x`);
  });

  test('the Google link carries the title, the time and the address, and nothing else', () => {
    const url = new URL(googleLink(event('bn')));
    expect(url.origin).toBe('https://calendar.google.com');
    expect([...url.searchParams.keys()]).toEqual(['action', 'text', 'dates', 'details']);
    expect(url.searchParams.get('text')).toBe(event('bn').title);
    expect(url.searchParams.get('dates')).toBe('20261231T180000Z/20261231T181500Z');
    expect(url.searchParams.get('details')).toBe('https://fun.example.dev/firework/');
    expect(new URL(googleLink(event('en', 360, ''))).searchParams.has('details')).toBe(false);
  });
});
