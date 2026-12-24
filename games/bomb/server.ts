/**
 * Pass the Bomb's API and its Durable Object, shaped for the series' Worker (server/router.ts).
 * Wiring it in takes the few lines listed in PROGRESS.md.
 */
import { handle, type Namespace } from './src/server/handler';

export { BombObject } from './src/server/object';

export const api = {
  game: 'bomb',
  handle: (request: Request, { env, path }: { env: unknown; path: string }): Promise<Response> =>
    handle(request, path, (env as { BOMB: Namespace }).BOMB),
};
