import type { Strings } from '../../../shared/i18n';

export type Key =
  | 'pageTitle'
  | 'langLabel'
  | 'grade'
  | 'pitch'
  | 'another'
  | 'mascot'
  | 'rule';

export const strings: Strings<Key> = {
  en: {
    pageTitle: 'Pass the Bomb',
    langLabel: 'Language',
    grade: 'ONE PIECE · VERY LOUD',
    pitch: 'A festival cracker. Pass it on before it pops.',
    another: 'Print another label',
    mascot: 'A proud, slightly worried tiger holding a long festival cracker with a lit fuse',
    rule: 'Answer like a sensible person. Not like you.',
  },
  bn: {
    pageTitle: 'পাস দ্য বোম',
    langLabel: 'ভাষা',
    grade: 'এক পিস · বিকট শব্দ',
    pitch: 'উৎসবের পটকা। ফাটার আগেই পাস করো।',
    another: 'আরেকটা লেবেল ছাপাও',
    mascot: 'গর্বিত কিন্তু একটু চিন্তিত এক বাঘ, হাতে জ্বলন্ত সলতেওয়ালা লম্বা পটকা',
    rule: 'সমঝদারের মতো উত্তর দাও, নিজের মতো না।',
  },
};

/** Printed along the black border: the same on both pages, as on a real bilingual label. */
export const BORDER_TEXT = {
  top: 'SUPERIOR QUALITY',
  right: 'আসল মাল · সাবধানে ধরবেন',
  bottom: 'উৎকৃষ্ট মানের পটকা',
  left: 'MADE IN 2026 · ২০২৬ সালে তৈরি',
} as const;
