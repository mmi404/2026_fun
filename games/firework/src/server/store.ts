/**
 * The order book, inside the one Durable Object. Two rows are written per order (both tables are
 * clustered, so there is no index to pay for), one row once per zone when its list freezes, and
 * nothing for a repeat or a refusal. Nothing here awaits, so no two orders can interleave.
 *
 * The brake: there are no accounts and no addresses are read, so all that can be capped is the
 * whole order book. The free plan writes 100,000 rows a day for all five games together; orders
 * may use half of that, 25,000 a day (50,000 rows), and 400 in any minute: room for a busy New
 * Year's Eve, while a script still needs an hour to use up a day. The day's count is the numbers given out since the
 * day's first, one extra row a day, and it survives a restart; the minute's is in memory.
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

export interface Limits {
  minute: number;
  day: number;
}

export const LIMITS: Limits = { minute: 400, day: 25_000 };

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

export function createStore(storage: Storage, clock: () => number = Date.now, limits: Limits = LIMITS) {
  const { sql } = storage;
  const rows = (query: string, ...bindings: unknown[]) => sql.exec(query, ...bindings).toArray();
  rows(
    'CREATE TABLE IF NOT EXISTS players (player TEXT PRIMARY KEY, n INTEGER, zone INTEGER, shell TEXT, message TEXT) WITHOUT ROWID',
  );
  rows(
    'CREATE TABLE IF NOT EXISTS orders (zone INTEGER, n INTEGER, shell INTEGER, message INTEGER, PRIMARY KEY (zone, n)) WITHOUT ROWID',
  );
  rows('CREATE TABLE IF NOT EXISTS frozen (zone INTEGER PRIMARY KEY, body TEXT)');
  // the free plan's day runs from 00:00 UTC, and so does this one
  rows('CREATE TABLE IF NOT EXISTS days (day INTEGER PRIMARY KEY, first INTEGER)');
  let today: { day: number; first: number; stored: boolean } | undefined;
  let minute = { at: 0, taken: 0 };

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
    /** 'closed' once the last midnight has shut; 'busy' when the brake is on. */
    order({ shell, message, zone, player }: Wish): Ordered | 'closed' | 'busy' {
      const before = rows('SELECT n, zone, shell, message FROM players WHERE player = ?', player)[0];
      if (before)
        return {
          number: before.n as number,
          shell: before.shell as ShellId,
          message: before.message as MessageId,
          zone: before.zone as number,
          repeat: true,
        };
      const now = clock();
      const open = openZone(zone, now);
      if (open === null) return 'closed';
      const day = Math.floor(now / 86_400_000);
      if (today?.day !== day) {
        const held = rows('SELECT first FROM days WHERE day = ?', day)[0];
        today = { day, first: held ? Number(held.first) : last, stored: !!held };
      }
      const at = Math.floor(now / 60_000);
      if (minute.at !== at) minute = { at, taken: 0 };
      if (last - today.first >= limits.day || minute.taken >= limits.minute) return 'busy';
      const number = last + 1;
      const { first, stored } = today;
      storage.transactionSync(() => {
        if (!stored) rows('INSERT INTO days (day, first) VALUES (?, ?)', day, first);
        rows('INSERT INTO players (player, n, zone, shell, message) VALUES (?, ?, ?, ?, ?)', player, number, open, shell, message);
        rows('INSERT INTO orders (zone, n, shell, message) VALUES (?, ?, ?, ?)', open, number, SHELLS.indexOf(shell), MESSAGES.indexOf(message));
      });
      // only now: a failed write leaves no gap
      last = number;
      today.stored = true;
      minute.taken++;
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
