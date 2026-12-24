/** The Worker's entry point. Only /api/* reaches it (see wrangler.jsonc). */
import { DurableObject } from 'cloudflare:workers';
import { BombObject, api as bomb } from '../games/bomb/server';
import { FireworkSky, api as firework } from '../games/firework/server';
import { api as trial } from '../games/trial/server';
import { createCounters, type Counts } from './counters';
import { createRouter } from './router';

/** Every game with an API, one line each. */
const GAMES = [trial, bomb, firework];

export { BombObject, FireworkSky };

export class Tally extends DurableObject<Env> {
  private counters: ReturnType<typeof createCounters>;

  constructor(state: DurableObjectState, env: Env) {
    super(state, env);
    this.counters = createCounters(state.storage.sql);
  }

  add(amounts: Counts): Counts {
    return this.counters.add(amounts);
  }

  read(): Counts {
    return this.counters.read();
  }
}

const route = createRouter(GAMES, (env, game) => env.TALLY.get(env.TALLY.idFromName(game)));

export default { fetch: route } satisfies ExportedHandler<Env>;
