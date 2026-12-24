/**
 * The arithmetic behind the Wreath Durable Object (one for each card), kept apart from it so it can
 * be tested. The server knows a card only by the hash of its link.
 *
 * Everything sits under one key of the object's storage, so a flower is one row written; the first
 * one also sets the alarm, the second row. Reading an empty wreath writes nothing at all.
 */
import type { FlowerId, Laid, WordsId } from './src/flowers/list.ts';

export const CAP = 500;
export const LATEST = 40;
export const LIFE_MS = 60 * 24 * 60 * 60 * 1000;

/** The part of a SQLite Durable Object's storage used here. */
export interface WreathStorage {
  kv: { get(key: string): unknown; put(key: string, value: unknown): void };
  setAlarm(at: number): unknown;
  deleteAll(): unknown;
}

export interface Sent extends Laid {
  seq: number;
}
export interface Wreath {
  total: number;
  /** newest first, at most LATEST */
  flowers: Sent[];
}

interface Stored {
  total: number;
  /** flower, words, device token; the token never leaves this object */
  list: [FlowerId, WordsId, string][];
}

export function createWreath(storage: WreathStorage, now: () => number = Date.now) {
  const load = () => storage.kv.get('wreath') as Stored | undefined;
  const sent = ([flower, words]: Stored['list'][number], i: number): Sent => ({ flower, words, seq: i + 1 });
  const view = (stored: Stored | undefined): Wreath => ({
    total: stored?.total ?? 0,
    flowers: (stored?.list ?? []).map(sent).slice(-LATEST).reverse(),
  });
  return {
    read: (): Wreath => view(load()),
    /** No await between the read and the write, so two requests cannot interleave. */
    leave({ flower, words }: Laid, device: string): Wreath & { mine: Sent } {
      const stored = load() ?? { total: 0, list: [] };
      const at = stored.list.findIndex((entry) => entry[2] === device);
      if (at >= 0) return { ...view(stored), mine: sent(stored.list[at]!, at) };
      const first = stored.total === 0;
      stored.total++;
      if (stored.list.length < CAP) stored.list.push([flower, words, device]);
      storage.kv.put('wreath', stored);
      if (first) void storage.setAlarm(now() + LIFE_MS);
      return { ...view(stored), mine: { flower, words, seq: stored.total } };
    },
    /** The alarm: sixty days after the first flower nothing is left. */
    expire: () => storage.deleteAll(),
  };
}
