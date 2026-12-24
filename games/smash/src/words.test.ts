import { describe, expect, it } from 'vitest';
import { fit, graphemes, splits, tidy } from './words';

describe('the player’s words', () => {
  it('counts what a reader counts, and never cuts a character in half', () => {
    expect(graphemes('👨‍👩‍👧 ক্ষ')).toHaveLength(3);
    const long = tidy('জ্যাম '.repeat(20));
    expect(graphemes(long)).toHaveLength(24);
    expect(tidy('a'.repeat(23) + '👨‍👩‍👧x')).toBe('a'.repeat(23) + '👨‍👩‍👧');
  });
  it('strips control and direction marks, keeps joiners', () => {
    expect(tidy('  a\u202Eb\nc  d')).toBe('a b c d');
    expect(tidy('র‍্যাব')).toContain('\u200D');
  });
  it('breaks only between words', () => {
    for (const lines of splits(['ট্রাফিক', 'জ্যাম', 'আর', 'হর্ন'], 3)) expect(lines.join(' ')).toBe('ট্রাফিক জ্যাম আর হর্ন');
    const found = fit('antidisestablishmentarianism', { w: 100, h: 100 }, (l) => l.length * 50, 1.1);
    expect(found.lines).toEqual(['antidisestablishmentarianism']);
    expect(found.size).toBeGreaterThan(0);
  });
  it('takes the lines that make the letters largest', () => {
    expect(fit('my boss', { w: 100, h: 100 }, (l) => l.length * 50, 1.1).lines).toEqual(['my', 'boss']);
    expect(fit('my boss', { w: 400, h: 60 }, (l) => l.length * 50, 1.1).lines).toEqual(['my boss']);
  });
});
