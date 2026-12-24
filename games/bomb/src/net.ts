/** The two places a move can go: the server, or a bomb kept in this page (the practice cracker).
    Both answer in the same shape. */
import { answer, create, light, settle, type Bomb, type Deps, type Result } from './rules/engine';
import { report, type Reply } from './rules/report';
import { practiceDeck } from './questions/practice';

export type Action = 'new' | 'light' | 'answer' | 'again';
export type Body = Partial<Record<'bomb' | 'turn' | 'player' | 'choice', string>>;
/** "gone": there is no such bomb. "busy": too many new bombs in a minute. "down": the server is
    away, slow or full. */
export type Outcome = Reply | 'gone' | 'busy' | 'down';
export type Post = (action: Action, body: Body) => Promise<Outcome>;

export const TIMEOUT_MS = 8_000;

export const server: Post = async (action, body) => {
  try {
    const response = await fetch(`/api/bomb/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await response.json()) as Reply & { error?: string };
    if (response.status === 404 && data.error === 'gone') return 'gone';
    if (response.status === 429 && data.error === 'slow-down') return 'busy';
    return response.ok && data.view ? data : 'down';
  } catch {
    return 'down';
  }
};

/** One phone passed round: hands take turns as two made-up players. */
export function practiceCracker(random: () => number = Math.random): Post {
  const deps: Deps = { now: Date.now, random, deck: practiceDeck };
  const holder = (bomb: Bomb, turn: string) => `practice-holder-${(bomb.turns.find((t) => t.token === turn)?.hand ?? 0) % 2}`;
  let bomb: Bomb | undefined;
  return async (action, body) => {
    if (action === 'new') {
      bomb = create(deps);
    }
    if (!bomb) return 'gone';
    const turn = action === 'new' ? bomb.turns[0]!.token : body.turn!;
    const move = { turn, player: holder(bomb, turn) };
    let result: Result | undefined;
    if (action === 'new' || action === 'light') result = light(bomb, move, deps);
    else if (action === 'answer') result = answer(bomb, { ...move, choice: body.choice! }, deps);
    bomb = result ? result.bomb : settle(bomb, deps.now());
    return {
      ok: !result || result.ok,
      ...(result && !result.ok ? { reason: result.reason } : {}),
      ...(action === 'new' ? { bomb: bomb.id, turn } : {}),
      ...report(bomb, move, deps),
    };
  };
}
