/** SERVER ONLY. The bindings in memory, for tests and screenshots: the same handler and object code,
    with storage in a Map and one request at a time per object, as Durable Objects behave. */
import type { Counts } from '../../../../server/counters';
import { createRouter } from '../../../../server/router';
import { bombApi } from '../../server';
import type { Deps } from '../rules/engine';
import { createBrake } from './brake';
import type { Namespace } from './handler';
import { BombObject, type State } from './object';

export interface Stored {
  data: Map<string, unknown>;
  alarm?: number;
}

export function fakeBombs(deps: Partial<Deps> = {}) {
  const stored = new Map<string, Stored>();
  const queues = new Map<string, Promise<unknown>>();
  const state = (name: string): State => ({
    storage: {
      get: async (key) => structuredClone(stored.get(name)?.data.get(key)),
      put: async (key, value) => {
        const entry = stored.get(name) ?? { data: new Map<string, unknown>() };
        stored.set(name, entry);
        entry.data.set(key, structuredClone(value));
      },
      setAlarm: async (at) => {
        stored.get(name)!.alarm = at;
      },
      deleteAll: async () => {
        stored.delete(name);
      },
    },
  });
  const object = (name: string) => new BombObject(state(name), undefined, deps);
  const namespace: Namespace<string> = {
    idFromName: (name) => name,
    get: (name) => ({
      fetch: (url, init) => {
        const run = (queues.get(name) ?? Promise.resolve()).then(() => object(name).fetch(new Request(url, init)));
        queues.set(name, run.catch(() => {}));
        return run;
      },
    }),
  };
  const counts: Counts = {};
  const route = createRouter([bombApi(createBrake(deps.now))], () => ({
    add: async (amounts) => {
      for (const [name, n] of Object.entries(amounts)) counts[name] = (counts[name] ?? 0) + n;
    },
    read: async () => ({ ...counts }),
  }));
  return {
    stored,
    counts,
    object,
    /** A request through the series' router, as the Worker takes it. */
    handle: (request: Request): Promise<Response> => route(request, { BOMB: namespace as Namespace } as unknown as Env),
  };
}
