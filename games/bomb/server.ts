/**
 * Pass the Bomb's API and its Durable Object, shaped for the series' Worker (server/router.ts).
 *   POST /api/bomb/{new,light,answer,again}   the game (src/server/handler.ts)
 *   POST /api/bomb/tally                      {"lit": 1, ...}, sent once per visit
 *   GET  /api/bomb/counts                     the totals
 */
import type { GameApi } from '../../server/router';
import { addToTally, readTally, type TallyRules } from '../../server/tally';
import { COUNTERS } from './src/counters';
import { createBrake, type Brake } from './src/server/brake';
import { handle, type Namespace } from './src/server/handler';

export { BombObject } from './src/server/object';

const rules: TallyRules = { names: COUNTERS, max: 40 };

export function bombApi(brake: Brake = createBrake()): GameApi {
  return {
    game: 'bomb',
    async handle(request, { env, path, tally }) {
      if (path === 'tally') return addToTally(request, tally(), rules);
      if (path === 'counts') return readTally(request, tally(), rules);
      return handle(request, path, (env as unknown as { BOMB: Namespace }).BOMB, brake);
    },
  };
}

export const api = bombApi();
