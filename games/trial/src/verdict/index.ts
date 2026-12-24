import type { Lang } from '../../../../shared/i18n';
import { seededRandom, stableHash } from '../../../../shared/random';
import { BANK, SERIOUS_MESSAGE } from './bank';
import { categorise, compile, isSerious, words, type Category } from './match';

export type { Category };

export interface Verdict {
  kind: 'verdict';
  /** Same in both languages, for example "gym-2". Safe to put in a link. */
  id: string;
  caseNumber: string;
  category: Category;
  chargeTitle: string;
  remark: string;
  sentence: string;
}

export interface Serious {
  kind: 'serious';
  message: string;
}

export type Judgement = Verdict | Serious;

export const verdictIds: readonly string[] = Object.entries(BANK).flatMap(([category, list]) =>
  list.map((_, i) => `${category}-${i + 1}`),
);

function caseNumber(crime: string, lang: Lang): string {
  const number = `2026/${1000 + (stableHash(crime) % 9000)}`;
  return lang === 'en' ? number : number.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]!);
}

/**
 * Shows a chosen verdict in either language. An id from a broken link falls back to the crime's own
 * verdict, and serious text gets the serious reply whatever id came with it.
 */
export function render(id: string, crime: string, lang: Lang): Judgement {
  if (isSerious(crime)) return { kind: 'serious', message: SERIOUS_MESSAGE[lang] };
  if (!verdictIds.includes(id)) return judge(crime, lang);
  const [category, n] = id.split('-') as [Category, string];
  const [chargeTitle, remark, sentence] = BANK[category][+n - 1]![lang];
  return {
    kind: 'verdict',
    id,
    caseNumber: caseNumber(crime, lang),
    category,
    chargeTitle,
    remark,
    sentence,
  };
}

const hints = new Map<string, RegExp>();

/**
 * Verdicts whose hints match the crime best; if none match, the general ones. This keeps a joke
 * about a guitar away from someone who never mentioned one.
 */
function candidates(category: Category, crime: string): number[] {
  const haystack = words(crime);
  const scores = BANK[category].map(({ hint }) => {
    if (!hint) return 0;
    let pattern = hints.get(hint);
    if (!pattern) hints.set(hint, (pattern = compile(hint)));
    return haystack.match(pattern)?.length ?? 0;
  });
  const best = Math.max(...scores);
  return scores.flatMap((score, i) => {
    const wanted = best > 0 ? score === best : !BANK[category][i]!.hint;
    return wanted ? [i] : [];
  });
}

/** The choice depends only on the crime, so both languages reach the same verdict. */
export function judge(crime: string, lang: Lang): Judgement {
  const category = categorise(crime);
  const pool = candidates(category, crime);
  const pick = pool[Math.floor(seededRandom(stableHash(crime))() * pool.length)]!;
  return render(`${category}-${pick + 1}`, crime, lang);
}
