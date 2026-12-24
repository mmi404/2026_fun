import { describe, expect, test } from 'vitest';
import type { Kept } from '../keep';
import { type FrozenSky, midnightOf } from '../server/rules';
import { composeCard, type Facts } from './compose';

const kept: Kept = { shell: 'willow', message: 'sleep', zone: 360, number: 2481 };
const sky = (total: number): FrozenSky => ({
  zone: 360, frozen: true, total, shells: [], messages: [],
  draw: [[7, 0, 1], [2481, 1, 0]],
});
const before = midnightOf(360) - 3_600_000;
const after = midnightOf(360) + 3_600_000;
const facts = (over: Partial<Facts> = {}): Facts => ({
  kept, lang: 'en', now: before, data: null, rehearsal: false, address: '', ...over,
});
const digits = /[0-9০-৯]/;

describe('what the picture says', () => {
  test.each([
    ['en', 'No. 2,481', 'Opens at Dhaka’s midnight', 'Order your own shell'],
    ['bn', 'নং ২,৪৮১', 'ফুটবে ঢাকা সময় রাত ১২টায়', 'আপনার বাজিটিও অর্ডার করুন'],
  ] as const)('%s, before midnight: the plate with its stamp', (lang, stamp, opens, invite) => {
    expect(composeCard(facts({ lang }))).toMatchObject({ kind: 'plate', stamp, opens, invite, mark: '' });
  });

  test.each([
    ['en', '1,234 fireworks for this midnight. Yours is one of them.'],
    ['bn', 'এই মাঝরাতে ১,২৩৪টি বাজি। তার একটি আপনার।'],
  ] as const)('%s, after midnight: the true total and the others that were ordered', (lang, total) => {
    const card = composeCard(facts({ lang, now: after, data: sky(1234) }));
    expect(card).toMatchObject({ kind: 'sky', total, others: [0] });
  });

  test('no list, no total; no number, no stamp', () => {
    expect(composeCard(facts({ now: after }))).toMatchObject({ total: '', others: [] });
    expect(composeCard(facts({ now: after, data: sky(0) }))).toMatchObject({ total: '' });
    const unnumbered = { ...kept, number: null };
    expect(composeCard(facts({ kept: unnumbered }))).toMatchObject({ stamp: '' });
    const card = composeCard(facts({ kept: unnumbered, now: after, data: sky(3) }));
    // the total does not claim to include a shell the book never got
    expect(card).toMatchObject({ who: 'In your own sky', total: '3 fireworks for this midnight.' });
  });

  test('a rehearsal is marked and counts nothing', () => {
    const card = composeCard(facts({ kept: { ...kept, number: null }, now: after, data: sky(5), rehearsal: true }));
    expect(card).toMatchObject({ mark: 'Rehearsal / মহড়া', total: '', others: [] });
    expect(card.kind === 'sky' && digits.test(card.who)).toBe(false);
  });

  test('once no one can order, it does not ask anyone to', () => {
    const card = composeCard(facts({ now: midnightOf(-660) + 1, data: sky(2) }));
    expect(card.invite).toBe('Watch the skies again');
  });
});
