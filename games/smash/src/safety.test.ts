import { describe, expect, it } from 'vitest';
import { judge } from './safety';
import { strings, SUGGESTIONS, theirThing } from './strings';

const kind = (text: string) => judge(text).kind;

describe('what is not painted', () => {
  it.each([
    'myself', 'me', 'I want to die', 'kill myself', 'suicide', 'end my life', 'i hate myself', 'cutting myself', 's u i c i d e',
    'আমি', 'নিজেকে', 'আত্মহত্যা', 'মরে যেতে চাই', 'বাঁচতে ইচ্ছে করে না', 'more jete chai', 'amake',
  ])('answers kindly: %s', (text) => expect(kind(text)).toBe('self'));

  it.each([
    'kill my boss', 'beat my wife', 'punch him', 'slap that teacher', 'my boss should die', 'murder', 'rape', 'go die', 'shoot the driver',
    'sex tape', 'nudes', 'f u c k', 'fuuuuck', 'you bitch', 'khanki', 'boss ke marbo', 'ওকে মেরে ফেলব', 'খুন', 'বসকে মার', 'বস কে পিটাই', 'বসের মাইর',
    'যৌন', 'চোদনা', 'বাল',
  ])('asks for something else: %s', (text) => expect(kind(text)).toBe('no'));

  it.each(['Rafi', 'Rafi bhai', 'Mr Karim', 'Sakib Ahmed', 'রাফি', 'রাফি ভাই', 'John'])('nudges to the thing about them: %s', (text) =>
    expect(judge(text)).toEqual({ kind: 'name', name: text }),
  );

  it.each([
    'my boss', 'my ex', 'ট্রাফিক জ্যাম', "Rafi's excuses", 'রাফির অজুহাত', 'traffic jam', 'killer deadlines', 'my boss\'s 11 PM texts', 'Monday meetings',
    'the beat of that horn', 'kill switch', 'মশার কামড়', 'বিকালের জ্যাম', 'মার্কেটিং', 'আমার বস', 'বালিশ', 'sussex rail', 'hit songs', '😡 deadline', '2026',
    'exam results', 'burnt rice', 'আমার ডায়েট', 'slap bass', 'my hair loss', 'Dhaka heat',
  ])('paints: %s', (text) => expect(kind(text)).toBe('ok'));

  it('names the thing about a person as one would say it', () => {
    expect(theirThing('en', 'Rafi')).toBe('Rafi’s excuses');
    expect(theirThing('bn', 'রাফি')).toBe('রাফির অজুহাত');
    expect(theirThing('bn', 'করিম')).toBe('করিমের অজুহাত');
    expect(theirThing('bn', 'Rafi')).toBe('Rafi-এর অজুহাত');
  });

  it('paints every ready suggestion, in both languages, within the limit', async () => {
    const { graphemes, LIMIT } = await import('./words');
    for (const lang of ['en', 'bn'] as const)
      for (const list of Object.values(SUGGESTIONS[lang])) {
        expect(list).toHaveLength(4);
        for (const text of list) {
          expect(kind(text), text).toBe('ok');
          expect(graphemes(text).length, text).toBeLessThanOrEqual(LIMIT);
        }
      }
    expect(Object.keys(strings.en)).toEqual(Object.keys(strings.bn));
  });
});
