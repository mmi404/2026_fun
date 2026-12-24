import type { Strings } from '../../../shared/i18n';

export type Key = 'title' | 'line1' | 'line2' | 'slogan' | 'other' | 'otherLabel' | 'mute' | 'hit' | 'hint' | 'again' | 'crash' | 'broken';

export const strings: Strings<Key> = {
  en: {
    title: 'Smash 2026',
    line1: 'Smash',
    line2: '2026',
    slogan: 'Bye bye, old year!',
    other: 'বাংলা',
    otherLabel: 'বাংলা ভাষায় দেখুন',
    mute: 'Mute sound',
    hit: 'Glass bottle. Hold, then let go to smash it',
    hint: 'Hold, then let go!',
    again: 'Again',
    crash: 'CRASH!',
    broken: 'Smashed to pieces.',
  },
  bn: {
    title: 'ভাঙো ২০২৬',
    line1: 'ভাঙো',
    line2: '২০২৬',
    slogan: 'বিদায় পুরান বছর!',
    other: 'EN',
    otherLabel: 'View in English',
    mute: 'শব্দ বন্ধ করো',
    hit: 'কাচের বোতল। চেপে ধরে ছেড়ে দিলেই ভাঙবে',
    hint: 'চেপে ধরো, তারপর ছাড়ো!',
    again: 'আবার',
    crash: 'ঝনাৎ!',
    broken: 'ভেঙে চুরমার।',
  },
};
