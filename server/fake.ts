/** Test stand-ins: the Durable Object's SQL on Node's own SQLite. */
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { createCounters, type Sql } from './counters.ts';
import type { TallyStore } from './tally.ts';

export function fakeSql(): Sql {
  const db = new DatabaseSync(':memory:');
  return {
    exec(query, ...bindings) {
      const rows = db.prepare(query).all(...(bindings as SQLInputValue[])) as Record<string, unknown>[];
      return { toArray: () => rows };
    },
  };
}

export function fakeStore(): TallyStore {
  const counters = createCounters(fakeSql());
  return { add: async (amounts) => counters.add(amounts), read: async () => counters.read() };
}
