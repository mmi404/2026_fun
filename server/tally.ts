/**
 * Anonymous named counters, one set per game. Only numbers for names on the game's list get through,
 * so no player text can ever be stored.
 */
import { ApiError, allow, json, readBody, sameOrigin } from './http';
import type { Counts } from './counters';

export interface TallyRules {
  names: readonly string[];
  /** the most one request may add to one counter */
  max: number;
}

/** What the Durable Object offers, as the handlers see it. */
export interface TallyStore {
  add(amounts: Counts): Promise<unknown>;
  read(): Promise<Counts>;
}

/** The request body: a flat object of listed names and small positive whole numbers. */
export function parseAmounts(body: string, { names, max }: TallyRules): Counts {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    throw new ApiError(400, 'bad-json');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new ApiError(400, 'bad-body');
  const entries = Object.entries(data);
  if (!entries.length) throw new ApiError(400, 'empty');
  for (const [name, n] of entries) {
    if (!names.includes(name)) throw new ApiError(400, 'unknown-counter');
    if (!Number.isInteger(n) || (n as number) < 1) throw new ApiError(400, 'bad-number');
  }
  // more than the most is counted as the most, so a long visit is not thrown away
  return Object.fromEntries(entries.map(([name, n]) => [name, Math.min(n as number, max)]));
}

/** POST: add to the counters. */
export async function addToTally(request: Request, store: TallyStore, rules: TallyRules): Promise<Response> {
  allow(request, 'POST');
  sameOrigin(request);
  await store.add(parseAmounts(await readBody(request), rules));
  return json({ ok: true });
}

/** GET: every counter on the list, zero if never counted. */
export async function readTally(request: Request, store: TallyStore, { names }: TallyRules): Promise<Response> {
  allow(request, 'GET');
  const counts = await store.read();
  return json({ counts: Object.fromEntries(names.map((name) => [name, counts[name] ?? 0])) });
}
