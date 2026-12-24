/** /api/<game>/<path> goes to that game's handler. */
import { ApiError, json } from './http';
import type { TallyStore } from './tally';

declare global {
  /** the Worker's bindings, listed in env.d.ts */
  interface Env {}
}

export interface Context {
  env: Env;
  /** the path after /api/<game>/ */
  path: string;
  /** this game's counters */
  tally(): TallyStore;
}

export interface GameApi {
  game: string;
  handle(request: Request, context: Context): Promise<Response>;
}

export function createRouter(games: readonly GameApi[], tally: (env: Env, game: string) => TallyStore) {
  return async (request: Request, env: Env): Promise<Response> => {
    try {
      const [, api, name, ...rest] = new URL(request.url).pathname.split('/');
      const found = api === 'api' && games.find((g) => g.game === name);
      if (!found) throw new ApiError(404, 'not-found');
      return await found.handle(request, { env, path: rest.join('/'), tally: () => tally(env, found.game) });
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.code }, error.status, error.headers);
      // the kind of failure only: nothing from the request is ever logged
      console.error('api failed', error instanceof Error ? error.name : typeof error);
      return json({ error: 'server' }, 500);
    }
  };
}
