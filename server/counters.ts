/**
 * The arithmetic behind the Tally Durable Object, kept apart from it so it can be tested.
 * All of a game's counters live in one row: one row read and one row written per request, which
 * matters because the free plan counts rows (100,000 written a day).
 */

/** The part of a Durable Object's SQL storage used here. */
export interface Sql {
  exec(query: string, ...bindings: unknown[]): { toArray(): Record<string, unknown>[] };
}

export type Counts = Record<string, number>;

export function createCounters(sql: Sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS tally (id INTEGER PRIMARY KEY CHECK (id = 1), counts TEXT NOT NULL)');
  const read = (): Counts => {
    const row = sql.exec('SELECT counts FROM tally WHERE id = 1').toArray()[0];
    return row ? (JSON.parse(row.counts as string) as Counts) : {};
  };
  return {
    read,
    /** No await between the read and the write, so two requests cannot interleave. */
    add(amounts: Counts): Counts {
      const counts = read();
      for (const [name, n] of Object.entries(amounts)) counts[name] = (counts[name] ?? 0) + n;
      sql.exec(
        'INSERT INTO tally (id, counts) VALUES (1, ?1) ON CONFLICT (id) DO UPDATE SET counts = ?1',
        JSON.stringify(counts),
      );
      return counts;
    },
  };
}
