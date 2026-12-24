import { describe, expect, it } from 'vitest';
import { cleanName, fate, fateIds } from './fate';
import { BANK } from './fate/bank';
import { CATEGORIES, decode, encode, PREFIX, type Funeral } from './link';

const base: Funeral = { lang: 'bn', text: 'রোজ জিমে যাব', id: 'gym-2', confirmed: true };

describe('the link', () => {
  it('lists every category', () => expect([...CATEGORIES].sort()).toEqual(Object.keys(BANK).sort()));
  it('goes round in Bangla, English, emoji and every set', () => {
    for (const text of ['রোজ জিমে যাব।', 'Go to the gym…', 'gym 🏋️ রোজ', 'ক্‌ষ র‍্যা', '<img src=x onerror=alert(1)>']) {
      expect(decode(encode({ ...base, text }))).toEqual({ ...base, text });
    }
    for (const id of fateIds) expect(decode(encode({ ...base, id }))?.id).toBe(id);
    expect(decode(encode({ ...base, lang: 'en', confirmed: false }))).toMatchObject({ lang: 'en', confirmed: false });
  });
  it('carries the salt, and still reads a link made without one', () => {
    for (const text of ['রোজ জিমে যাব', 'x'.repeat(80), '🏋️'.repeat(40)]) {
      const salted = { ...base, text, salt: 'Ab-_09zZ' };
      expect(decode(encode(salted))).toEqual(salted);
    }
    expect(decode(encode(base))).not.toHaveProperty('salt');
  });
  it('gives the friend the same card, however long the words were', () => {
    for (const input of ['Go to the gym every day '.repeat(8), 'I will I will run a marathon', 'আমি রোজ বই পড়ব ' .repeat(9)]) {
      const sent = fate(input, 'en', undefined, true);
      if (sent.kind !== 'fate') throw new Error(sent.kind);
      expect(cleanName(sent.name)).toBe(sent.name);
      const read = decode(encode({ lang: 'en', text: sent.name, id: sent.id, confirmed: true }))!;
      expect(fate(read.text, 'en', read.id, true)).toEqual(sent);
    }
  });
  it('never throws, and refuses anything altered', () => {
    const good = encode({ ...base, salt: 'Ab-_09zZ' });
    const bad = ['', '#', PREFIX, `${PREFIX}z`, `${PREFIX}!!!z`, `${PREFIX}${'A'.repeat(5000)}z`, good.slice(0, -1), good.slice(0, -5) + 'z', '#f=<script>z', '#s=abcz'];
    for (let i = PREFIX.length; i < good.length - 1; i++) {
      bad.push(good.slice(0, i) + (good[i] === 'A' ? 'B' : 'A') + good.slice(i + 1));
    }
    for (const fragment of bad) expect(decode(fragment), fragment).toBeNull();
    for (let i = 0; i < 2000; i++) {
      const noise = btoa(String.fromCharCode(...Array.from({ length: i % 60 }, (_, n) => (i * 31 + n * 17) % 256))).replace(/[+/=]/g, 'A');
      expect(() => decode(`${PREFIX}${noise}z`)).not.toThrow();
    }
  });
  it('strips invisible steering characters', () => {
    expect(decode(encode({ ...base, text: 'gym\u202e\u0000 now' }))?.text).toBe('gym now');
  });
});
