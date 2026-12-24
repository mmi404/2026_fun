/** SERVER ONLY. One object holds one bomb: the engine's Bomb, saved whenever a move returns a new
    one. Plain class (fetch and alarm), so nothing here depends on the Workers runtime. */
import { json as reply } from '../../../../server/http';
import { answer, create, light, settle, type Bomb, type Deps, type Result } from '../rules/engine';
import { report } from '../rules/report';
import { deck } from './deck';

export const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

/** The part of a Durable Object's state used here. */
export interface State {
  storage: {
    get(key: string): Promise<unknown>;
    put(key: string, value: unknown): Promise<void>;
    setAlarm(at: number): Promise<void>;
    deleteAll(): Promise<void>;
  };
}

/** [0, 1) from the platform's cryptographic generator. */
export const secureRandom = (): number => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;

export type Action = 'new' | 'light' | 'answer' | 'again';

export interface Input {
  bomb: string;
  turn: string;
  player: string;
  choice: string;
}

export class BombObject {
  private readonly state: State;
  private readonly deps: Deps;

  constructor(state: State, _env?: unknown, deps: Partial<Deps> = {}) {
    this.state = state;
    this.deps = { now: Date.now, random: secureRandom, deck, ...deps };
  }

  /** Called only by the Worker, which has already checked every field. */
  async fetch(request: Request): Promise<Response> {
    const action = new URL(request.url).pathname.slice(1) as Action;
    const input = (await request.json()) as Input;
    // storage calls hold back other requests, so read, move and write cannot interleave
    const stored = (await this.state.storage.get('bomb')) as Bomb | undefined;
    return action === 'new' ? this.start(input, stored) : this.move(action, input, stored);
  }

  private async start({ bomb: id, player }: Input, stored: Bomb | undefined): Promise<Response> {
    if (stored) return reply({ error: 'taken' }, 409);
    const fresh = { ...create(this.deps), id };
    const turn = fresh.turns[0]!.token;
    const lit = light(fresh, { turn, player }, this.deps);
    await this.state.storage.put('bomb', lit.bomb);
    await this.state.storage.setAlarm(lit.bomb.createdAt + KEEP_MS);
    return reply({ ok: true, bomb: id, turn, ...report(lit.bomb, { turn, player }, this.deps) });
  }

  private async move(action: Action, input: Input, stored: Bomb | undefined): Promise<Response> {
    if (!stored) return reply({ error: 'gone' }, 404);
    const move = { turn: input.turn, player: input.player };
    let result: Result | undefined;
    if (action === 'light') result = light(stored, move, this.deps);
    else if (action === 'answer') result = answer(stored, { ...move, choice: input.choice }, this.deps);
    const bomb = result ? result.bomb : settle(stored, this.deps.now());
    if (bomb !== stored) await this.state.storage.put('bomb', bomb);
    if (!bomb.turns.some((t) => t.token === move.turn)) return reply({ error: 'gone' }, 404);
    const refused = result && !result.ok ? { reason: result.reason } : {};
    return reply({ ok: !result || result.ok, ...refused, ...report(bomb, move, this.deps) });
  }

  /** The only alarm: a week after it was lit, the bomb is forgotten. */
  async alarm(): Promise<void> {
    await this.state.storage.deleteAll();
  }
}
