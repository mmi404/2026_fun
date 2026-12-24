/**
 * Trial's API: four anonymous numbers and nothing else.
 *   POST /api/trial/tally   {"confessions": 1, ...}   sent once per visit
 *   GET  /api/trial/counts  the totals
 */
import { ApiError } from '../../server/http';
import type { GameApi } from '../../server/router';
import { addToTally, readTally, type TallyRules } from '../../server/tally';
import { COUNTERS } from './src/counters';

const rules: TallyRules = { names: COUNTERS, max: 10 };

export const api: GameApi = {
  game: 'trial',
  async handle(request, { path, tally }) {
    if (path === 'tally') return addToTally(request, tally(), rules);
    if (path === 'counts') return readTally(request, tally(), rules);
    throw new ApiError(404, 'not-found');
  },
};
