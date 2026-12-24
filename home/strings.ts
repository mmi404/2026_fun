import type { Strings } from '../shared/i18n';

export type Key = 'pageTitle' | 'langLabel' | 'month' | 'day' | 'date' | 'goodbye' | 'note' | 'licences';

export const strings: Strings<Key> = {
  en: {
    pageTitle: 'Goodbye 2026',
    langLabel: 'Language',
    month: 'December 2026',
    day: 'Thursday',
    date: '31',
    goodbye: 'Goodbye 2026',
    note: 'One last page. Deal with what is on the table before it comes off.',
    licences: 'Font licences',
  },
  bn: {
    pageTitle: 'বিদায় ২০২৬',
    langLabel: 'ভাষা',
    month: 'ডিসেম্বর ২০২৬',
    day: 'বৃহস্পতিবার',
    date: '৩১',
    goodbye: 'বিদায় ২০২৬',
    note: 'আর একটাই পাতা বাকি। ছেঁড়ার আগে টেবিলের হিসাবগুলো চুকিয়ে যান।',
    licences: 'ফন্টের লাইসেন্স',
  },
};
