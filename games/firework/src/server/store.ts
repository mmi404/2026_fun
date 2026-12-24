/**
 * The order book, inside the one Durable Object. Two rows are written per order (both tables are
 * clustered, so there is no index to pay for), one row once per zone when its list freezes, and
 * nothing for a repeat or a refusal. Nothing here awaits, so no two orders can interleave.
 */
import { seededRandom, stableHash } from '../../../../shared/random';
import {
  DRAW_MAX,
  type Drawn,
  type FrozenSky,
  isFrozen,
  MESSAGES,
  type MessageId,
  openZone,
  type Ordered,
  SHELLS,
  type ShellId,
  type SkyReply,
  ZONE_IDS,
} from './rules';

export interface Storage {
  sql: { exec(query: string, ...bindings: unknown[]): { toArray(): Record<string, unknown>[] } };
  /** All of the writes or none. */
  transactionSync<T>(write: () => T): T;
}

export interface Wish {
  shell: ShellId;
  message: MessageId;
  zone: number;
  player: string;
}

/** A fair pick of at most `max`, each as likely as any other, the same every time it is asked. */
export function sample<T>(list: readonly T[], max: number, seed: number): T[] {
  if (list.length <= max) return [...list];
  const rand = seededRandom(seed);
  const index = list.map((_, i) => i);
  for (let i = 0; i < max; i++) {
    const j = i + Math.floor(rand() * (index.length - i));
    [index[i], index[j]] = [index[j]!, index[i]!];
  }
  // drawn in the order they were placed
  return index.slice(0, max).sort((a, b) => a - b).map((i) => list[i]!);
}

export function createStore(storage: Storage, clock: () => number = Date.now) {
  const { sql } = storage;
  const rows = (query: string, ...bindings: unknown[]) => sql.exec(query, ...bindings).toArray();
  rows(
    'CREATE TABLE IF NOT EXISTS players (player TEXT PRIMARY KEY, n INTEGER, zone INTEGER, shell TEXT, message TEXT) WITHOUT ROWID',
  );
  rows(
    'CREATE TABLE IF NOT EXISTS orders (zone INTEGER, n INTEGER, shell INTEGER, message INTEGER, PRIMARY KEY (zone, n)) WITHOUT ROWID',
  );
  rows('CREATE TABLE IF NOT EXISTS frozen (zone INTEGER PRIMARY KEY, body TEXT)');

  // the last number given out: one short look into each zone, once per life of the object
  let last = Math.max(
    0,
    ...ZONE_IDS.map((zone) => Number(rows('SELECT max(n) AS n FROM orders WHERE zone = ?', zone)[0]?.n ?? 0)),
  );
  const totals = new Map<number, number>();
  const skies = new Map<number, FrozenSky>();

  const total = (zone: number): number => {
    let found = totals.get(zone);
    if (found === undefined) {
      found = Number(rows('SELECT count(*) AS c FROM orders WHERE zone = ?', zone)[0]!.c);
      totals.set(zone, found);
    }
    return found;
  };

  function freeze(zone: number): FrozenSky {
    const held = rows('SELECT body FROM frozen WHERE zone = ?', zone)[0];
    if (held) return JSON.parse(held.body as string) as FrozenSky;
    const all = rows('SELECT n, shell, message FROM orders WHERE zone = ? ORDER BY n', zone);
    const shells = SHELLS.map(() => 0);
    const messages = MESSAGES.map(() => 0);
    for (const row of all) {
      shells[row.shell as number]!++;
      messages[row.message as number]!++;
    }
    const draw = sample(all, DRAW_MAX, stableHash(`${zone}:${all.length}`)).map(
      (row): Drawn => [row.n as number, row.shell as number, row.message as number],
    );
    const sky: FrozenSky = { zone, frozen: true, total: all.length, shells, messages, draw };
    rows('INSERT INTO frozen (zone, body) VALUES (?, ?)', zone, JSON.stringify(sky));
    return sky;
  }

  return {
    /** Null once the last midnight has shut. */
    order({ shell, message, zone, player }: Wish): Ordered | null {
      const before = rows('SELECT n, zone, shell, message FROM players WHERE player = ?', player)[0];
      if (before)
        return {
          number: before.n as number,
          shell: before.shell as ShellId,
          message: before.message as MessageId,
          zone: before.zone as number,
          repeat: true,
        };
      const open = openZone(zone, clock());
      if (open === null) return null;
      const number = last + 1;
      storage.transactionSync(() => {
        rows('INSERT INTO players (player, n, zone, shell, message) VALUES (?, ?, ?, ?, ?)', player, number, open, shell, message);
        rows('INSERT INTO orders (zone, n, shell, message) VALUES (?, ?, ?, ?)', open, number, SHELLS.indexOf(shell), MESSAGES.indexOf(message));
      });
      // only now: a failed write leaves no gap
      last = number;
      const count = totals.get(open);
      if (count !== undefined) totals.set(open, count + 1);
      return { number, shell, message, zone: open, repeat: false };
    },

    sky(zone: number): SkyReply {
      if (!isFrozen(zone, clock())) return { zone, frozen: false, total: total(zone) };
      let sky = skies.get(zone);
      if (!sky) skies.set(zone, (sky = freeze(zone)));
      return sky;
    },
  };
}

export type Store = ReturnType<typeof createStore>;
