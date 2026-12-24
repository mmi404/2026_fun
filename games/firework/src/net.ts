/**
 * The page's side of the API: at most one order and one sky per play, never polled. A failed
 * request is tried once more after a random wait; a refusal is not tried again.
 */
import { isFrozen, type FrozenSky, type Ordered, type SkyReply } from './server/rules';
import type { Wish } from './server/store';

export interface Net {
  fetch: (url: string, init?: RequestInit) => Promise<Response>;
  random: () => number;
  sleep: (ms: number) => Promise<unknown>;
}

const browser: Net = {
  fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout?.(8000) }),
  random: Math.random,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/** The longest wait before the second try. */
export const RETRY_MS = 4000;

async function twice<T>(net: Net, url: string, init?: RequestInit, good?: (body: T) => boolean): Promise<T | 'closed' | 'busy' | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await net.sleep(500 + net.random() * (RETRY_MS - 500));
    try {
      const response = await net.fetch(url, init);
      if (response.status === 410) return 'closed';
      // the brake is on: asking again at once would only press on it
      if (response.status === 429) return 'busy';
      if (response.ok) {
        const body = (await response.json()) as T;
        if (!good || good(body)) return body;
      } else if (response.status < 500 && response.status !== 404) return null;
    } catch {
      // offline, timed out, or not JSON
    }
  }
  return null;
}

export type OrderReply = Ordered & { at: number; now: number };

export function sendOrder(wish: Wish, net: Net = browser): Promise<OrderReply | 'closed' | 'busy' | null> {
  return twice<OrderReply>(
    net,
    '/api/firework/order',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(wish) },
    (body) => Number.isInteger(body.number),
  );
}

export async function fetchSky(zone: number, net: Net = browser): Promise<FrozenSky | null> {
  const sky = await twice<SkyReply>(net, `/api/firework/sky/${zone}`, undefined, (body) => body.frozen === true);
  return sky && typeof sky === 'object' && sky.frozen ? sky : null;
}

/**
 * When to ask for a zone's sky: a random moment in the two minutes before its midnight, so that a
 * crowd does not arrive together. A little inside the freeze, and done well before the hour.
 */
export function askAt(now: number, midnight: number, random: () => number = Math.random): number {
  const from = Math.max(now, midnight - 115_000);
  const to = Math.max(from, midnight - 10_000);
  return from + random() * (to - from);
}

/** True from the moment the server will answer with the frozen list. */
export const canAsk = isFrozen;
