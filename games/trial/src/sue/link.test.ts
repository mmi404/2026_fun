import { describe, expect, it } from 'vitest';
import { BANK } from '../verdict/bank';
import { verdictIds } from '../verdict';
import { isSerious } from '../verdict/match';
import { CATEGORIES, MAX_CHARGE, MAX_NAME, clean, decode, encode, type Summons } from './link';
import { seriousText } from './serious';
import { sueStrings } from './strings';

const base: Summons = { lang: 'en', friend: 'Rafi', from: 'Nadia', charge: 'Borrowed my charger in March', id: 'money-1', depth: 0 };
const trip = (s: Summons) => decode(encode(s), verdictIds);
const fill140 = (piece: string) => clean(piece.repeat(200), MAX_CHARGE);
const BANGLA = 'চার্জার ধার নিয়ে গেছে মার্চ মাসে, এখন বলে ওটা নাকি ওরই। বিছানায় শুয়ে বলে “রাস্তায় আছি” আর চায়ের বিল দেয় না কোনোদিন। ক্ষ্ম ৳৫০ ';
const ENGLISH = 'Borrowed my charger in March and calls it his own now, says on my way from under the blanket, and has never once paid for the tea. ';

/** An arbitrary fragment built the way encode does, to put hostile bytes past the checksum. */
function forge(bytes: number[]): string {
  let hash = 0x811c9dc5;
  for (const b of bytes) hash = Math.imul(hash ^ b, 0x01000193) >>> 0;
  const all = [...bytes, (hash >> 16) & 255, (hash >> 8) & 255, hash & 255];
  return `#s=${Buffer.from(all).toString('base64url')}z`;
}
const bytesOf = (text: string) => [...Buffer.from(text, 'latin1')];
const raw = (friend: number[], from: number[], charge: number[], head = [1, 0, 0, 0, 1]) =>
  forge([...head, friend.length, ...friend, from.length, ...from, charge.length >> 8, charge.length & 255, ...charge]);

describe('the link', () => {
  it('knows every category and every verdict', () => {
    expect([...CATEGORIES].sort()).toEqual(Object.keys(BANK).sort());
    for (const id of verdictIds) expect(trip({ ...base, id })?.id).toBe(id);
  });

  it.each([
    ['Bangla', 'রাফি', 'নাদিয়া', fill140(BANGLA)],
    ['emoji and joined emoji', '😴Rafi', '👩‍💻', fill140('😴📱 👨‍👩‍👧 🇧🇩 ')],
    ['mixed text', 'Rafi ভাই', 'না’দিয়া', 'gym এ যায় না। says “কাল” — every ক্‌ষ time, ৳500 & $& <b>'],
    ['other scripts', 'José', '太郎', fill140('汉字 é Ω ')],
    ['no sender', 'R', '', 'x'],
    ['longest names', 'অ'.repeat(MAX_NAME), 'ঁ'.repeat(4), 'W'.repeat(MAX_CHARGE)],
  ])('round trips %s', (_, friend, from, charge) => {
    for (const lang of ['en', 'bn'] as const) {
      const sent: Summons = { lang, friend: clean(friend, MAX_NAME), from: clean(from, MAX_NAME), charge: clean(charge, MAX_CHARGE), id: 'other-2', depth: 3 };
      expect(encode(sent)).toMatch(/^#s=[A-Za-z0-9_-]+z$/);
      expect(trip(sent)).toEqual(sent);
    }
  });

  it('round trips 500 random cases', () => {
    let seed = 7;
    const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const pools = [' abcXYZ019.,!?\'"<>&#%', 'অআকখগঘচিুেোা্ড়য়ৎ০৯৳।', '😴📱🍕\u200d\u200c’“”é—汉'];
    const string = (max: number) => {
      const chars = [...pools[random(3)]!, ...pools[random(3)]!];
      return clean(Array.from({ length: random(max) + 1 }, () => chars[random(chars.length)]).join(''), max);
    };
    for (let i = 0; i < 500; i++) {
      const sent: Summons = {
        lang: random(2) ? 'bn' : 'en',
        friend: string(MAX_NAME) || 'F',
        from: string(MAX_NAME),
        charge: string(MAX_CHARGE) || 'c',
        id: verdictIds[random(verdictIds.length)]!,
        depth: random(256),
      };
      expect(trip(sent)).toEqual(sent);
    }
  });

  it('rejects every truncation, and junk added to either end', () => {
    for (const sample of [encode(base), encode({ ...base, lang: 'bn', charge: fill140(BANGLA) })]) {
      for (let n = 0; n < sample.length; n++) {
        expect(decode(sample.slice(0, n), verdictIds), `cut at ${n}`).toBeNull();
        // cut off, but happening to end in the closing letter
        expect(decode(`${sample.slice(0, n)}z`, verdictIds) && n < sample.length - 1, `cut at ${n} + z`).toBeFalsy();
      }
      for (const bad of [`${sample}.`, `${sample}z`, `${sample} `, sample.replace('#s=', '#t='), sample.replace('#s=', '#s=A')]) {
        expect(decode(bad, verdictIds), bad).toBeNull();
      }
    }
  });

  it('rejects any single changed character', () => {
    const sample = encode(base);
    for (let i = 3; i < sample.length; i++) {
      const swap = sample[i] === 'A' ? 'B' : 'A';
      expect(decode(sample.slice(0, i) + swap + sample.slice(i + 1), verdictIds), `at ${i}`).toBeNull();
    }
  });

  it('rejects unknown ids, versions and languages, over-long and empty fields, and bad bytes', () => {
    const f = bytesOf('Rafi');
    const c = bytesOf('late');
    expect(decode(raw(f, [], c), verdictIds)).not.toBeNull();
    for (const head of [[2, 0, 0, 0, 1], [1, 2, 0, 0, 1], [1, 0, 0, 99, 1], [1, 0, 0, 0, 0], [1, 0, 0, 0, 200]]) {
      expect(decode(raw(f, [], c, head), verdictIds), String(head)).toBeNull();
    }
    expect(decode(raw(bytesOf('a'.repeat(21)), [], c), verdictIds)).toBeNull();
    expect(decode(raw(f, [], bytesOf('a'.repeat(141))), verdictIds)).toBeNull();
    expect(decode(raw([], [], c), verdictIds)).toBeNull();
    expect(decode(raw(f, [], []), verdictIds)).toBeNull();
    for (const bytes of [[0x7f], [0], [7, 1], [8, 0xff, 0xff, 0xff], [31]]) {
      expect(decode(raw(f, [], bytes), verdictIds), String(bytes)).toBeNull();
    }
    for (const junk of ['', '#', '#s=', '#s=z', '#s=%%%z', `#s=${'A'.repeat(5000)}z`, '#s=<script>z', '#s=রাফিz']) {
      expect(decode(junk, verdictIds), junk).toBeNull();
    }
  });

  it('strips control and bidi characters, and keeps markup as plain text', () => {
    // RLO, isolate, NUL, newline, a lone surrogate
    const escape = (code: number) => [7, code >> 8, code & 255];
    const nasty = [...escape(0x202e), ...bytesOf('<img src=x onerror=alert(1)>'), ...escape(0x2066), ...escape(0xd800), ...escape(10), ...escape(0x200f)];
    const read = decode(raw([...escape(0x202e), ...bytesOf('Rafi')], escape(0), nasty), verdictIds)!;
    expect(read).toMatchObject({ friend: 'Rafi', from: '', charge: '<img src=x onerror=alert(1)>' });
    expect(clean('a\u202eb\u2069c\u0007\n\n d\u200be', 20)).toBe('abc de');
    expect(clean(`x${'\u0301'.repeat(30)}`, 140)).toHaveLength(5);
    expect(clean('ক্‌ষ 👩‍💻', 20)).toBe('ক্‌ষ 👩‍💻');
  });

  it('stays short: a full Bangla case is under 700 characters of link', () => {
    const origin = 'https://goodbye-2026.example.workers.dev/trial/'.length;
    const sizes = (['en', 'bn'] as const).map((lang) => {
      const text = lang === 'bn' ? BANGLA : ENGLISH;
      const names = lang === 'bn' ? ['রাফি', 'নাদিয়া'] : ['Rafi', 'Nadia'];
      const typical = origin + encode({ lang, friend: names[0]!, from: names[1]!, charge: sueStrings[lang].charge2, id: 'money-1', depth: 0 }).length;
      const full = origin + encode({ lang, friend: clean(text, 20), from: clean(text, 20), charge: fill140(text), id: 'money-1', depth: 0 }).length;
      console.log(`${lang} link: typical ${typical}, full 140-character charge and 20-character names ${full}`);
      return full;
    });
    for (const size of sizes) expect(size).toBeLessThan(400);
  });
});

describe('serious text in a suit', () => {
  it.each([
    'kill yourself', 'you should kill yourself', 'go die, you want to die', 'you beat your little brother', 'beats his wife', 'you hit me',
    'you touched me', 'wants to die', 'তুই তোর বউকে মারিস', 'আত্মহত্যা কর', 'bou ke maris', 'তুমি বাচ্চাটাকে মেরেছিস', 'i want to kill myself',
  ])('stops: %s', (text) => expect(seriousText(text)).toBeDefined());

  it('checks the names too, and returns wording the engine itself calls serious', () => {
    expect(seriousText('late again', 'kill yourself')).toBeDefined();
    expect(seriousText('late again', 'Rafi', 'suicide')).toBeDefined();
    expect(isSerious(seriousText('you beat your wife')!)).toBe(true);
  });

  it.each([
    'you beat me at chess', 'killed my charger', 'replies after three working days', 'you hit snooze nine times', 'মশা মারিস সারারাত',
    'আড্ডা মারিস আর পড়িস না', 'owes me a cup of tea', 'you are dead to me until you return my hoodie',
    ...(['en', 'bn'] as const).flatMap((lang) => [sueStrings[lang].charge1, sueStrings[lang].charge2, sueStrings[lang].charge3]),
  ])('lets through: %s', (text) => expect(seriousText(text, 'Rafi', 'নাদিয়া')).toBeUndefined());
});
