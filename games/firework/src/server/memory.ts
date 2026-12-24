/** Test stand-in for the Durable Object's storage: the same SQL on Node's own SQLite. */
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { Storage } from './store';

export function memoryStorage(): Storage & { writes: () => number } {
  const db = new DatabaseSync(':memory:');
  let written = 0;
  return {
    sql: {
      exec(query, ...bindings) {
        const statement = db.prepare(query);
        if (/^INSERT/.test(query)) written += Number(statement.run(...(bindings as SQLInputValue[])).changes);
        else {
          const rows = statement.all(...(bindings as SQLInputValue[])) as Record<string, unknown>[];
          return { toArray: () => rows };
        }
        return { toArray: () => [] };
      },
    },
    transactionSync(write) {
      db.exec('BEGIN');
      try {
        const result = write();
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    /** Rows written so far. */
    writes: () => written,
  };
}
