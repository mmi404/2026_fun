/** Palette from DESIGN.md. The deep indigo doubles as the printer's key-block ink on paper. */
export const PAPER = '#EADFC6';
export const INDIGO = '#0E1A33';
export const ORANGE = '#E8762C';
export const VERMILION = '#C93A2B';
export const GREEN = '#5E9C76';
export const GOLD = '#F0CF7A';

/** Ink numbers used by the shell drawings. 0 is the ember orange that launches first. */
export const INKS = [ORANGE, VERMILION, GREEN, GOLD] as const;
export type Ink = 0 | 1 | 2 | 3;
