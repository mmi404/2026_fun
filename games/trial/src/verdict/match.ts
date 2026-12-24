import { normaliseText } from '../../../../shared/random';
import { isHarm } from './harm';
import { SERIOUS, TOPICS, type Topic } from './keywords';

export type Category = Topic | 'other';

/**
 * Keyword syntax (comma separated):
 *   Latin:  word   = whole word, also with -s, -d, -es, -ed, -ing
 *   Bangla: stem   = start of a word, so suffixes still match
 *   =word   whole word only
 *   stem*   start of a word
 */
export function compile(list: string): RegExp {
  const parts = list
    .split(',')
    .map((raw) => {
      const exact = raw.startsWith('=');
      const prefix = raw.endsWith('*');
      const word = normaliseText(raw.replace(/^=|\*$/g, ''));
      if (exact) return word;
      if (prefix || /\p{Script=Bengali}/u.test(word)) return `${word}[^ ]*`;
      return `${word}(?:s|d|es|ed|ing)?`;
    })
    .sort((a, b) => b.length - a.length);
  return new RegExp(`(?<= )(?:${parts.join('|')})(?= )`, 'g');
}

/** Words only, space padded. Latin and Bangla glued together ("gymএ") are split apart. */
export function words(text: string): string {
  const clean = normaliseText(text)
    .replace(/['’\u200c\u200d]/g, '')
    .replace(/(\p{Script=Latin})(?=\p{Script=Bengali})|(\p{Script=Bengali})(?=\p{Script=Latin})/gu, '$& ');
  return ` ${(clean.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).join(' ')} `;
}

const serious = compile(SERIOUS);
// Order of TOPICS is the tie-break.
const topics = Object.entries(TOPICS).map(([name, list]) => [name as Topic, compile(list)] as const);

export function isSerious(text: string): boolean {
  const haystack = words(text);
  return haystack.search(serious) >= 0 || isHarm(haystack);
}

/** Most keyword matches wins; on a tie the earlier topic wins. */
export function categorise(text: string): Category {
  const haystack = words(text);
  let best: Category = 'other';
  let bestCount = 0;
  for (const [name, pattern] of topics) {
    const count = haystack.match(pattern)?.length ?? 0;
    if (count > bestCount) {
      best = name;
      bestCount = count;
    }
  }
  return best;
}
