/** Which hands turn the rule round. Pure and seeded; the server (and the practice cracker) decide. */
import { seededRandom, stableHash } from '../../../../shared/random';

/** The first two hands learn the ordinary rule. */
export const FIRST_FLIP_HAND = 2;

/** Never twice running. A coin toss after every unflipped hand gives about one hand in three. */
export function flipped(seed: number, hand: number): boolean {
  let flip = false;
  for (let h = FIRST_FLIP_HAND; h <= hand; h++) flip = !flip && seededRandom(stableHash(`flip:${seed}:${h}`))() < 0.5;
  return flip;
}
