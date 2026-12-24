/** Questions for the browser and the server: texts and seeded order. No answers here. */
import type { Lang } from '../../../../shared/i18n';
import { seededRandom, stableHash } from '../../../../shared/random';
import { BN } from './bn';
import { EN, type QuestionId } from './en';
import type { Entry } from './types';

export type { QuestionId };
export const IDS = Object.keys(EN) as QuestionId[];
const BANKS: Record<Lang, Record<QuestionId, Entry>> = { en: EN, bn: BN };

export interface Option {
  id: string;
  text: string;
}

export const isQuestion = (id: string): id is QuestionId => Object.hasOwn(EN, id);

/** Option ids are positions in the bank entry, the same in both languages. */
export const optionIds = (id: QuestionId): string[] =>
  EN[id].slice(1).map((_, i) => String(i));

/** The question text with its options in the order given. */
export function question(id: QuestionId, lang: Lang, order: readonly string[] = optionIds(id)) {
  const [q, ...texts] = BANKS[lang][id];
  return { q, options: order.map((o): Option => ({ id: o, text: texts[Number(o)]! })) };
}

function shuffled<T>(list: readonly T[], seed: number): T[] {
  const random = seededRandom(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** The nth question of a chain: no repeats until the whole bank has gone round. */
export const questionFor = (seed: number, hand: number): QuestionId => shuffled(IDS, seed)[hand % IDS.length]!;

export const optionsFor = (seed: number, hand: number): string[] =>
  shuffled(optionIds(questionFor(seed, hand)), stableHash(`${seed}:${hand}`));
