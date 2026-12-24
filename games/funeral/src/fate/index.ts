import type { Lang } from '../../../../shared/i18n';
import { normaliseText, seededRandom, stableHash } from '../../../../shared/random';
import { needsAsk } from './ask';
import { BANK } from './bank';
import { categorise, type Category } from './categories';
import { isFaith, isPerson, isRecovery, needsCare } from './safety';
import { compile, count, words } from './text';

export type { Category };

export const MAX_NAME = 80;

export interface Fate {
  kind: 'fate';
  /** Same in both languages, for example "gym-2". Safe to put in a link. */
  id: string;
  category: Category;
  /** The deceased: the resolution, tidied. */
  name: string;
  /** ISO dates, always in 2027. */
  born: string;
  died: string;
  bornText: string;
  diedText: string;
  cause: string;
  epitaph: string;
  survivedBy: string;
}

/** No card and no death: a plain message instead. */
export type NoteKind = 'care' | 'recovery' | 'faith' | 'person' | 'empty';
export interface Note {
  kind: NoteKind;
  message: string;
}

export const NOTES: Record<NoteKind, Record<Lang, string>> = {
  care: {
    en: 'This sounds heavy, and it matters far more than any game. Please talk to someone you trust today. If you or someone else is in danger now, call your local emergency services. You deserve help, and you do not have to carry this alone.',
    bn: 'মনে হচ্ছে আপনার ওপর দিয়ে অনেক কিছু যাচ্ছে। এটা যেকোনো খেলার চেয়ে অনেক বড় ব্যাপার। আজই বিশ্বাস করেন এমন কারও সঙ্গে কথা বলুন। আপনি বা অন্য কেউ এখন বিপদে থাকলে স্থানীয় জরুরি সেবায় যোগাযোগ করুন। আপনি সাহায্য পাওয়ার যোগ্য, এই ভার একা বইতে হবে না।',
  },
  recovery: {
    en: 'This one we will not bury. It is worth keeping alive, and a hard day does not end it. Go gently, begin again as often as you need, and let someone who cares help you. We are on your side.',
    bn: 'এটাকে আমরা কবর দেব না। এটা বাঁচিয়ে রাখার মতো, একটা খারাপ দিনে শেষ হয়ে যায় না। নিজের ওপর কঠোর হবেন না, যতবার লাগে আবার শুরু করুন, আর কাছের কাউকে পাশে রাখুন। আমরা আপনার পাশে আছি।',
  },
  faith: {
    en: 'Matters of faith we leave in peace. No funeral here. We wish you well with it.',
    bn: 'বিশ্বাস আর উপাসনার বিষয়ে আমরা হাত দিই না। এখানে কোনো বিদায়ের আয়োজন নেই। আপনার জন্য শুভকামনা।',
  },
  person: {
    en: 'We only bury resolutions, never people. If someone you love is ill or gone, we are truly sorry. To arrange a funeral, write something you meant to do, such as “call home more often”.',
    bn: 'আমরা শুধু সংকল্পকে বিদায় দিই, কোনো মানুষকে নয়। প্রিয় কেউ অসুস্থ বা প্রয়াত হলে আমরা আন্তরিক সমবেদনা জানাই। বিদায়ের আয়োজন করতে লিখুন যা করবেন ভেবেছিলেন, যেমন “বাড়িতে আরও বেশি ফোন করব”।',
  },
  empty: {
    en: 'There is nothing to remember yet. Write one thing you mean to do in 2027.',
    bn: 'এখনও স্মরণ করার মতো কিছু নেই। ২০২৭ সালে করবেন ভাবছেন এমন একটা কাজ লিখুন।',
  },
};

export const fateIds: readonly string[] = Object.entries(BANK).flatMap(([category, list]) =>
  list.map((_, i) => `${category}-${i + 1}`),
);

const LEAD_IN = [
  /^(?:my )?(?:new years? |2027 )?resolution(?: for 2027)?(?: is| :|:)? (?:to )?/i,
  /^(?:in 2027,? )?(?:i|we)(?: will|ll| shall| want to| wanna| am going to|m going to| am gonna|m gonna| promise to| must| would like to| plan to| need to| have to| should| hope to)(?: finally| really)? /i,
  /^(?:to )(?=\S+ )/i,
  /^(?:আমার (?:সংকল্প|রেজোলিউশন)(?: হলো| হল| :|:)? )/,
  /^(?:আমি|ami) (?=\S+ )/i,
];

/**
 * The deceased's name: the resolution without its "I will", capitalised and short enough to print.
 * Tidying a name again changes nothing, so a link that carries the name gives the same card.
 */
export function cleanName(input: string): string {
  let name = tidy(input);
  for (let next = tidy(name); next !== name; next = tidy(name)) name = next;
  return name;
}

function tidy(input: string): string {
  let text = input
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === '\u200c' || c === '\u200d' ? c : ' '))
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["“'«]+|["”'».!।,;:\s-]+$/g, '');
  // apostrophes are dropped for matching the lead-in only
  for (const lead of LEAD_IN) {
    const plain = text.replace(/'/g, '');
    const match = lead.exec(plain);
    if (!match) continue;
    let dropped = 0;
    let i = 0;
    for (; i < text.length && dropped < match[0].length; i++) if (text[i] !== "'") dropped++;
    const rest = text.slice(i).trim();
    if (rest) text = rest;
  }
  const chars = [...text];
  if (chars.length > MAX_NAME) {
    const cut = chars.slice(0, MAX_NAME - 1).join('');
    const space = cut.lastIndexOf(' ');
    text = `${(space > MAX_NAME / 2 ? cut.slice(0, space) : cut).trim()}…`;
  }
  return text.replace(/^\p{Ll}/u, (c) => c.toUpperCase());
}

const hints = new Map<string, RegExp>();

/**
 * Entries whose hints match the resolution best; if none match, the general ones. This keeps a joke
 * about a guitar away from someone who never mentioned one.
 */
export function candidates(category: Category, resolution: string): number[] {
  const haystack = words(resolution);
  const scores = BANK[category].map(({ hint }) => {
    if (!hint) return 0;
    let pattern = hints.get(hint);
    if (!pattern) hints.set(hint, (pattern = compile(hint)));
    return count(haystack, pattern);
  });
  const best = Math.max(...scores);
  return scores.flatMap((score, i) => ((best > 0 ? score === best : !BANK[category][i]!.hint) ? [i] : []));
}

/**
 * When resolutions of each kind tend to die, as [days after 1 January, weight]. The 7th and 11th
 * day after are the two "Quitter's Days" (8 and 12 January 2027).
 */
const PEAKS: Record<Category, readonly (readonly [number, number])[]> = {
  gym: [[7, 4], [11, 4], [18, 2], [31, 1]],
  sleep: [[3, 4], [5, 3], [8, 2], [11, 1]],
  study: [[9, 3], [14, 3], [20, 2], [30, 1]],
  money: [[8, 2], [15, 2], [30, 4]],
  phone: [[3, 4], [5, 3], [11, 2]],
  food: [[4, 3], [7, 3], [11, 2], [20, 1]],
  reading: [[11, 2], [18, 3], [26, 2], [35, 1]],
  learning: [[11, 2], [18, 3], [30, 2], [37, 1]],
  love: [[4, 3], [9, 3], [18, 2]],
  work: [[4, 3], [7, 3], [11, 3], [20, 1]],
  general: [[7, 3], [11, 3], [18, 2], [30, 1]],
};

/** Days after 1 January: near a peak, mostly 2 to 40; a rare one lasts into spring. */
export function lifespan(category: Category, seed: number): number {
  const rnd = seededRandom(seed);
  if (rnd() < 0.04) return 41 + Math.floor(rnd() * 60);
  const peaks = PEAKS[category];
  let at = rnd() * peaks.reduce((sum, [, weight]) => sum + weight, 0);
  const [day] = peaks.find(([, weight]) => (at -= weight) < 0) ?? peaks[0]!;
  const jitter = Math.round((rnd() + rnd() - 1) * 4);
  return Math.min(40, Math.max(2, day + jitter));
}

const MONTHS: Record<Lang, readonly string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  bn: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
};

export function dateText(iso: string, lang: Lang): string {
  const [year, month, day] = iso.split('-').map(Number) as [number, number, number];
  const text = `${day} ${MONTHS[lang][month - 1]} ${year}`;
  return lang === 'en' ? text : text.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]!);
}

const note = (kind: NoteKind, lang: Lang): Note => ({ kind, message: NOTES[kind][lang] });

/** Not refused, but not clearly everyday either: the page asks before anything is computed. */
export interface Ask {
  kind: 'ask';
}

/** The kind reply a text must get instead of a card, if any. */
export function screen(input: string): NoteKind | undefined {
  // the whole text is screened, not only what fits on the card
  if (needsCare(input)) return 'care';
  if (words(input).trim() === '') return 'empty';
  if (isFaith(input)) return 'faith';
  if (isRecovery(input)) return 'recovery';
  const name = cleanName(input);
  if (isPerson(name, categorise(name) !== 'general') === true) return 'person';
  return undefined;
}

/**
 * The fate of one resolution. It depends only on the text, so both languages reach the same entry.
 * `id` is for links: an unknown one falls back to the text's own entry. Screening comes first;
 * `confirmed` is the player's "it is an ordinary one", and never gets round a refusal.
 */
export function fate(input: string, lang: Lang, id?: string, confirmed = false): Fate | Note | Ask {
  const refused = screen(input);
  if (refused) return note(refused, lang);
  const name = cleanName(input);
  const category = categorise(name);
  if (!confirmed && needsAsk(input, category)) return { kind: 'ask' };
  const seed = stableHash(normaliseText(name));
  let chosen = id && fateIds.includes(id) ? id : undefined;
  if (!chosen) {
    const pool = candidates(category, name);
    chosen = `${category}-${pool[Math.floor(seededRandom(seed)() * pool.length)]! + 1}`;
  }
  const [from, n] = chosen.split('-') as [Category, string];
  const [cause, epitaph, survivedBy] = BANK[from][+n - 1]![lang];
  const born = '2027-01-01';
  const died = new Date(Date.UTC(2027, 0, 1 + lifespan(category, seed ^ 0x5eed))).toISOString().slice(0, 10);
  return {
    kind: 'fate',
    id: chosen,
    category,
    name,
    born,
    died,
    bornText: dateText(born, lang),
    diedText: dateText(died, lang),
    cause,
    epitaph,
    survivedBy,
  };
}
