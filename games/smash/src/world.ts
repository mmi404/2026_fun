/**
 * The world's count: read once when the page opens, reported once when it is left (shared/tally).
 * Only the five categories and whole numbers ever go out. Nothing is made up: with no answer from
 * the server, only the player's own smashes are shown.
 */
import { createTally } from '../../../shared/tally';
import { COUNTERS, MOST, type Category } from './counters';

export type Counts = Partial<Record<Category, number>>;

/** The server's answer, or nothing if it is not what was asked for. */
export function readCounts(data: unknown): Counts | undefined {
  const counts = (data as { counts?: unknown } | null)?.counts;
  if (typeof counts !== 'object' || !counts) return undefined;
  const out: Counts = {};
  for (const name of COUNTERS) {
    const n = (counts as Record<string, unknown>)[name];
    if (typeof n === 'number' && Number.isSafeInteger(n) && n >= 0) out[name] = n;
  }
  return out;
}

export interface Tallies {
  /** the player's own smashes this visit */
  mine: number;
  /** the world's, the player's included; undefined while the server is silent */
  world: number | undefined;
}

export function createWorldCount(onNews: () => void) {
  const tally = createTally<Category>('smash');
  const own: Counts = {};
  let server: Counts | undefined;
  let total = 0;
  return {
    async read(): Promise<void> {
      try {
        const stop = new AbortController();
        const patience = setTimeout(() => stop.abort(), 6000);
        const response = await fetch('/api/smash/counts', { signal: stop.signal });
        clearTimeout(patience);
        if (!response.ok) return;
        server = readCounts(await response.json());
        onNews();
      } catch {
        // no server, no world count
      }
    },
    add(category: Category): void {
      if (total >= MOST) return;
      total++;
      own[category] = (own[category] ?? 0) + 1;
      tally.add(category);
    },
    /** For one category, or for all of them. */
    of(category?: Category): Tallies {
      const sum = (counts: Counts) => (category ? (counts[category] ?? 0) : COUNTERS.reduce((s, c) => s + (counts[c] ?? 0), 0));
      const mine = sum(own);
      return { mine, world: server && sum(server) + mine };
    },
    /** everything smashed this visit */
    get smashes() {
      return total;
    },
  };
}
