/** Questions for the browser: texts in a language. No answers here. */
import type { Lang } from '../../../../shared/i18n';
import { BN } from './bn';
import { EN, type QuestionId } from './en';
import { optionIds } from './order';
import type { Entry } from './types';

export * from './order';
const BANKS: Record<Lang, Record<QuestionId, Entry>> = { en: EN, bn: BN };

export interface Option {
  id: string;
  text: string;
}

/** The question text with its options in the order given. */
export function question(id: QuestionId, lang: Lang, order: readonly string[] = optionIds(id)) {
  const [q, ...texts] = BANKS[lang][id];
  return { q, options: order.map((o): Option => ({ id: o, text: texts[Number(o)]! })) };
}
