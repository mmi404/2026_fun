/** What a reply says about a bomb. Used by the server and by the practice cracker, so the page
    treats both alike. Pure. */
import { makeLabel } from '../brand';
import { MAX_HANDS, passOn, view, type Bomb, type Deps, type Refusal, type View } from './engine';

export type Chain = 'running' | 'exploded' | 'expired' | 'complete';

/** How the chain ended. Nothing about any person. */
export interface Summary {
  /** hands that held it, counting the one it blew up on */
  hands: number;
  survived: number;
  /** from lighting to the end */
  ms: number;
  cause: 'wrong' | 'timeout';
  brand: readonly [en: string, bn: string];
}

export interface Report {
  view: View;
  chain: Chain;
  /** the next link's token, only for the holder who earned it */
  next?: string;
  summary?: Summary;
}

export interface Reply extends Report {
  ok: boolean;
  reason?: Refusal;
  /** only from "new" */
  bomb?: string;
  turn?: string;
}

/** Everything one browser is told: its view, the next link if it alone earned it, and how the chain stands. */
export function report(bomb: Bomb, move: { turn: string; player: string }, deps: Deps): Report {
  const seen = view(bomb, move, deps.now())!;
  const last = bomb.turns[bomb.turns.length - 1]!;
  const { survived } = seen;
  const chain: Chain =
    last.status === 'exploded' ? 'exploded' : last.status === 'expired' ? 'expired' : survived === MAX_HANDS ? 'complete' : 'running';
  const passed = passOn(bomb, move, deps);
  const summary: Summary | undefined =
    last.status === 'exploded'
      ? { hands: bomb.turns.length, survived, ms: Math.max(0, last.endedAt! - bomb.createdAt), cause: last.cause!, brand: makeLabel(bomb.id).brand }
      : undefined;
  return { view: seen, chain, ...(passed.ok ? { next: passed.next } : {}), ...(summary ? { summary } : {}) };
}
