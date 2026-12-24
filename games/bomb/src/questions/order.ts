/** The seeded order of questions and options. No texts in a chosen language and no DOM, so the
    server can use it. */
import { seededRandom, stableHash } from '../../../../shared/random';
import { EN, type QuestionId } from './en';

export type { QuestionId };
export const IDS = Object.keys(EN) as QuestionId[];

export const isQuestion = (id: string): id is QuestionId => Object.hasOwn(EN, id);

/** Option ids are positions in the bank entry, the same in both languages. */
export const optionIds = (id: QuestionId): string[] =>
  EN[id].slice(1).map((_, i) => String(i));

export function shuffled<T>(list: readonly T[], seed: number): T[] {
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
