/**
 * The colour rule: `travel` says how far midnight has gone round the world, 0..1. At 0 every shell
 * is ember orange only; vermilion, pine green and pale gold join as it goes.
 */
import { INKS, ORANGE } from './palette';

/** The travel above which each ink of INKS is available. Orange always is. */
const JOINS = [-1, 0.08, 0.3, 0.6] as const;

export const inkCount = (travel: number): number => JOINS.filter((from) => travel > from).length;

export const inkColor = (ink: number, travel: number): string => (travel > JOINS[ink]! ? INKS[ink]! : ORANGE);
