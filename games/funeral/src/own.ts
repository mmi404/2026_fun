/**
 * What this device remembers, and nothing else sees: the last few cards made here, and the flowers
 * sent from here. Storage can be closed or altered, so everything read back is checked, and a card
 * is screened again before it is shown.
 */
import { fateIds } from './fate';
import { isLaid, type Laid } from './flowers/list';

export interface OwnCard {
  text: string;
  id: string;
  confirmed: boolean;
  /** random, carried in the link, so a card's address cannot be worked out from its words */
  salt: string;
  shared: boolean;
}

export interface Given extends Laid {
  /** this device's token for this one card */
  device: string;
  delivered: boolean;
}

const CARDS = 'fun2026.funeral.cards';
const GIVEN = 'fun2026.funeral.flowers';
export const KEPT = 5;
const GIVEN_KEPT = 30;

const memory = new Map<string, string>();

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? memory.get(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  const text = JSON.stringify(value);
  memory.set(key, text);
  try {
    localStorage.setItem(key, text);
  } catch {
    // remembered for this visit only
  }
}

/** n random bytes as base64url. */
export const random = (n: number): string =>
  btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

export function cards(): OwnCard[] {
  const list = read(CARDS);
  if (!Array.isArray(list)) return [];
  return (list as OwnCard[])
    .filter((c) => !!c && typeof c.text === 'string' && c.text.length <= 400 && fateIds.includes(c.id) && /^[A-Za-z0-9_-]{8}$/.test(c.salt))
    .map(({ text, id, confirmed, salt, shared }) => ({ text, id, salt, confirmed: confirmed === true, shared: shared === true }))
    .slice(0, KEPT);
}

/** Puts a card first in the list. */
export const keep = (card: OwnCard): void =>
  write(CARDS, [card, ...cards().filter((c) => c.salt !== card.salt)].slice(0, KEPT));

const givenAll = (): [string, Given][] => {
  const list = read(GIVEN);
  return Array.isArray(list) ? (list as [string, Given][]).filter((e) => Array.isArray(e) && isLaid(e[1])) : [];
};

export const given = (card: string): Given | undefined => givenAll().find(([key]) => key === card)?.[1];

export const remember = (card: string, flower: Given): void =>
  write(GIVEN, [[card, flower], ...givenAll().filter(([key]) => key !== card)].slice(0, GIVEN_KEPT));
