import type { Strings } from '../../../shared/i18n';

export type Key =
  | 'title'
  | 'opening'
  | 'born'
  | 'died'
  | 'cause'
  | 'survived'
  | 'arrange'
  | 'ornament';

export const strings: Strings<Key> = {
  en: {
    title: 'Resolution Funeral',
    opening: 'In Affectionate Remembrance of',
    born: 'Born',
    died: 'Died',
    cause: 'Cause of death',
    survived: 'Survived by',
    arrange: 'Arrange a funeral',
    ornament: 'Raised ornament: a weeping willow over an urn, with an hourglass and a stopped alarm clock',
  },
  bn: {
    title: 'সংকল্পের শেষ বিদায়',
    opening: 'সশ্রদ্ধ স্মরণে',
    born: 'জন্ম',
    died: 'প্রয়াণ',
    cause: 'প্রয়াণের কারণ',
    survived: 'রেখে গেল',
    arrange: 'শেষ বিদায়ের আয়োজন করুন',
    ornament: 'উঁচু করা নকশা: ভস্মাধারের ওপর ঝুঁকে থাকা উইলো গাছ, পাশে বালুঘড়ি আর থেমে যাওয়া অ্যালার্ম ঘড়ি',
  },
};
