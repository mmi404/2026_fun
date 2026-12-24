/**
 * Smash's API: five anonymous numbers and nothing else.
 *   POST /api/smash/tally   {"traffic": 3, ...}   sent once per visit
 *   GET  /api/smash/counts  the totals, read once per visit
 */
import { ApiError } from '../../server/http';
import type { GameApi } from '../../server/router';
import { addToTally, readTally, type TallyRules } from '../../server/tally';
import { COUNTERS, MOST } from './src/counters';

export const rules: TallyRules = { names: COUNTERS, max: MOST };

export const api: GameApi = {
  game: 'smash',
  async handle(request, { path, tally }) {
    if (path === 'tally') return addToTally(request, tally(), rules);
    if (path === 'counts') return readTally(request, tally(), rules);
    throw new ApiError(404, 'not-found');
  },
};
