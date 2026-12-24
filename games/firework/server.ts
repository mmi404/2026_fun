/**
 * Firework's API and its one Durable Object, "the sky" (see src/server/). It imports nothing from
 * server/, so the lead wires it in with the lines listed in PROGRESS.md.
 */
import { createHandler, reply } from './src/server/handler';
import { createStore, type Storage } from './src/server/store';

/** A SQLite-backed Durable Object, spoken to by fetch. */
export class FireworkSky {
  private handle: (request: Request) => Promise<Response>;

  constructor(state: { storage: unknown }) {
    this.handle = createHandler(createStore(state.storage as Storage));
  }

  fetch(request: Request): Promise<Response> {
    return this.handle(request);
  }
}

interface Bindings {
  SKY: {
    idFromName(name: string): unknown;
    get(id: never): { fetch(request: Request): Promise<Response> };
  };
}

/** The edge cache, where there is one. */
const edge = () =>
  (globalThis as { caches?: { default?: { match(r: string): Promise<Response | undefined>; put(r: string, s: Response): Promise<void> } } })
    .caches?.default;

export const api = {
  game: 'firework',
  async handle(request: Request, { env, path }: { env: unknown; path: string }): Promise<Response> {
    const sky = request.method === 'GET' && path.startsWith('sky/');
    const key = new URL(request.url).origin + `/api/firework/${path}`;
    try {
      const held = sky ? await edge()?.match(key) : undefined;
      if (held) return held;
      const { SKY } = env as Bindings;
      const answer = await SKY.get(SKY.idFromName('sky') as never).fetch(request);
      if (sky && answer.headers.get('Cache-Control')?.startsWith('public')) await edge()?.put(key, answer.clone());
      return answer;
    } catch (error) {
      // an exhausted free plan lands here; the page plays on without us
      console.error('firework api failed', error instanceof Error ? error.name : typeof error);
      return reply({ error: 'server' }, 500);
    }
  },
};
