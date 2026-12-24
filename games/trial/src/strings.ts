import type { Strings } from '../../../shared/i18n';

export type Key =
  | 'pageTitle'
  | 'title'
  | 'judgeNote'
  | 'charge'
  | 'confess'
  | 'sceneLabel'
  | 'accusedLabel'
  | 'langLabel';

export const strings: Strings<Key> = {
  en: {
    pageTitle: '2026 on Trial',
    title: '2026 on Trial',
    judgeNote: 'he has already made up his mind',
    charge: 'You are the accused. The charge: whatever you did in 2026.',
    confess: 'Confess',
    sceneLabel: 'Pastel sketch of an enormous, disapproving judge with a gavel, seen from below',
    accusedLabel: 'A small, worried accused sitting in the witness box',
    langLabel: 'Language',
  },
  bn: {
    pageTitle: 'কাঠগড়ায় ২০২৬',
    title: 'কাঠগড়ায় ২০২৬',
    judgeNote: 'রায় উনি আগেই ঠিক করে ফেলেছেন',
    charge: 'আসামি আপনি। অভিযোগ: ২০২৬ সালে যা যা করেছেন।',
    confess: 'দোষ স্বীকার করুন',
    sceneLabel: 'নিচ থেকে দেখা হাতুড়ি হাতে এক বিশাল, বিরক্ত বিচারকের প্যাস্টেল স্কেচ',
    accusedLabel: 'কাঠগড়ায় বসা ছোট্ট, ভয় পাওয়া আসামি',
    langLabel: 'ভাষা',
  },
};
