/** The Worker's entry point. Only /api/* reaches it (see wrangler.jsonc). */
import { DurableObject } from 'cloudflare:workers';
import { BombObject, api as bomb } from '../games/bomb/server';
import { FireworkSky, api as firework } from '../games/firework/server';
import { api as funeral } from '../games/funeral/server';
import type { Laid } from '../games/funeral/src/flowers/list';
import { createWreath } from '../games/funeral/wreath';
import { api as smash } from '../games/smash/server';
import { api as trial } from '../games/trial/server';
import { createCounters, type Counts } from './counters';
import { createRouter } from './router';

/** Every game with an API, one line each. */
const GAMES = [trial, smash, bomb, firework, funeral];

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

/** One wreath for each funeral card, known only by the hash of its link. */
export class Wreath extends DurableObject<Env> {
  private wreath: ReturnType<typeof createWreath>;

  constructor(state: DurableObjectState, env: Env) {
    super(state, env);
    this.wreath = createWreath(state.storage);
  }

  read() {
    return this.wreath.read();
  }

  leave(laid: Laid, device: string) {
    return this.wreath.leave(laid, device);
  }

  async alarm() {
    await this.wreath.expire();
  }
}

const route = createRouter(GAMES, (env, game) => env.TALLY.get(env.TALLY.idFromName(game)));

export default { fetch: route } satisfies ExportedHandler<Env>;
