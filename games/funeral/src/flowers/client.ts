/**
 * The page's side of the wreath: one read when a shared card is opened, one write when a flower is
 * laid, never a poll. Any failure is `null`, and the page carries on without the server.
 */
import { encode, type Funeral } from '../link';
import { isLaid, type Laid } from './list';

export interface Wreath {
  total: number;
  flowers: Laid[];
  mine?: Laid;
}

/** The link in one fixed form, so both languages of a card share one wreath. */
export const canonical = (card: Omit<Funeral, 'lang' | 'confirmed'>): string => encode({ ...card, lang: 'en', confirmed: true });

/** The first 128 bits of the SHA-256 of that form: all the server is ever told about a card. */
export async function cardKey(fragment: string): Promise<string | null> {
  try {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fragment));
    return btoa(String.fromCharCode(...new Uint8Array(hash, 0, 16)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch {
    return null; // no secure context
  }
}

async function ask(key: string, init?: RequestInit): Promise<Wreath | null> {
  try {
    const reply = await fetch(`/api/funeral/flowers/${key}`, { ...init, signal: AbortSignal.timeout(6000) });
    if (!reply.ok) return null;
    const { total, flowers, mine } = (await reply.json()) as Wreath;
    if (!Number.isInteger(total) || total < 0 || !Array.isArray(flowers)) return null;
    return { total, flowers: flowers.filter(isLaid).slice(0, 40), mine: isLaid(mine) ? mine : undefined };
  } catch {
    return null;
  }
}

export const readWreath = (key: string) => ask(key);

export const layFlower = (key: string, { flower, words }: Laid, device: string) =>
  ask(key, { method: 'POST', body: JSON.stringify({ flower, words, device }) });
