/** Word matching, copied from Trial's approach (games/trial/src/verdict/match.ts). */
import { normaliseText } from '../../../../shared/random';

/**
 * Keyword syntax (comma separated):
 *   Latin:  word   = whole word, also with -s, -d, -es, -ed, -ing
 *   Bangla: stem   = start of a word, so suffixes still match
 *   =word   whole word only
 *   stem*   start of a word
 * NFC splits য়, ড়, ঢ় in two, so both sides are always normalised.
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

export const count = (haystack: string, pattern: RegExp): number => haystack.match(pattern)?.length ?? 0;
