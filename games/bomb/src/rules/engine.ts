/** The rules of Pass the Bomb as plain data and pure moves, for the server (and for a browser that
    wants to preview them). No clock, randomness or storage of its own: everything is injected.

    A bomb is a chain of turns. One turn = one link = one holder:
      waiting -> lit -> passed | exploded        (waiting -> expired if nobody lights it)
    Every move returns the new bomb, also when it is refused, because a refusal can be the moment a
    time-out is noticed. Callers must always store `result.bomb`. */

/** Thirty hands: longer than most friend groups, and half the question bank, so a chain never
    repeats a question and a second chain still has fresh ones. */
export const MAX_HANDS = 30;
export const BASE_MS = 10_000;
/** Each hand gets 0.2 s less than the one before, down to the floor at the 21st hand. */
export const STEP_MS = 200;
export const FLOOR_MS = 6_000;
/** Allowance for the trip there and back on a slow phone network. The server's clock decides. */
export const GRACE_MS = 1_500;
/** An unlit link goes stale after a day. */
export const LINK_TTL_MS = 24 * 60 * 60 * 1000;

export const turnMs = (hand: number): number => Math.max(FLOOR_MS, BASE_MS - STEP_MS * Math.max(0, hand));

export type TurnStatus = 'waiting' | 'lit' | 'passed' | 'exploded' | 'expired';

export interface Turn {
  token: string;
  /** 0 for the first hand. */
  hand: number;
  status: TurnStatus;
  questionId: string;
  /** Option ids in the order shown. */
  options: readonly string[];
  openedAt: number;
  holder?: string;
  deadline?: number;
  endedAt?: number;
  choice?: string;
  cause?: 'wrong' | 'timeout';
  /** The rule is turned round: the sensible answer blows up, every other one passes. */
  flipped?: true;
}

export interface Bomb {
  id: string;
  seed: number;
  createdAt: number;
  turns: readonly Turn[];
}

export interface Deck {
  question(seed: number, hand: number): string;
  options(seed: number, hand: number): readonly string[];
  /** Whether this option is the sensible one, whatever the hand's rule. */
  isCorrect(questionId: string, optionId: string): boolean;
  /** Hands on which the rule is turned round. */
  flipped?(seed: number, hand: number): boolean;
}

export interface Deps {
  /** Milliseconds, the server's clock. */
  now(): number;
  /** [0, 1). Tokens come from this: the server must pass a cryptographic source. */
  random(): number;
  deck: Deck;
}

export type Refusal =
  | 'unknown-turn'
  | 'bad-player'
  | 'held-by-another'
  | 'own-pass'
  | 'not-lit'
  | 'not-holder'
  | 'already-passed'
  | 'already-exploded'
  | 'already-expired'
  | 'too-late'
  | 'bad-choice'
  | 'not-passed'
  | 'chain-complete'
  | 'not-due'
  | 'already-over';

export type Result<T = object> =
  | ({ ok: true; bomb: Bomb; turn: Turn } & T)
  | { ok: false; reason: Refusal; bomb: Bomb };

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';
export const token = (random: () => number, length = 20): string =>
  Array.from({ length }, () => ALPHABET[Math.floor(random() * ALPHABET.length)]).join('');

/** A player is identified by a random token their browser keeps. */
export const isPlayer = (player: unknown): player is string =>
  typeof player === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(player);

function newTurn(seed: number, hand: number, deps: Deps): Turn {
  return {
    token: token(deps.random),
    hand,
    status: 'waiting',
    questionId: deps.deck.question(seed, hand),
    options: deps.deck.options(seed, hand),
    openedAt: deps.now(),
    ...(deps.deck.flipped?.(seed, hand) ? { flipped: true as const } : {}),
  };
}

export function create(deps: Deps): Bomb {
  const id = token(deps.random);
  const seed = Math.floor(deps.random() * 2 ** 32) >>> 0;
  return { id, seed, createdAt: deps.now(), turns: [newTurn(seed, 0, deps)] };
}

const replace = (bomb: Bomb, turn: Turn): Bomb => ({
  ...bomb,
  turns: bomb.turns.map((t) => (t.hand === turn.hand ? turn : t)),
});

/** Applies whatever time alone has done. Only the newest turn can still be running. */
export function settle(bomb: Bomb, now: number): Bomb {
  const last = bomb.turns[bomb.turns.length - 1]!;
  if (last.status === 'lit' && now > last.deadline! + GRACE_MS) {
    return replace(bomb, { ...last, status: 'exploded', cause: 'timeout', endedAt: last.deadline });
  }
  if (last.status === 'waiting' && now >= last.openedAt + LINK_TTL_MS) {
    return replace(bomb, { ...last, status: 'expired', endedAt: last.openedAt + LINK_TTL_MS });
  }
  return bomb;
}

const OVER = { passed: 'already-passed', exploded: 'already-exploded', expired: 'already-expired' } as const;

interface Move {
  turn: string;
  player: string;
}

function find(bomb: Bomb, move: Move, now: number) {
  const settled = settle(bomb, now);
  return { bomb: settled, turn: settled.turns.find((t) => t.token === move.turn) };
}

const refuse = (bomb: Bomb, reason: Refusal) => ({ ok: false as const, reason, bomb });

/** Takes the bomb and starts its clock. Asking again (a refresh) returns the same deadline. */
export function light(current: Bomb, move: Move, deps: Deps): Result {
  const now = deps.now();
  const { bomb, turn } = find(current, move, now);
  if (!turn) return refuse(bomb, 'unknown-turn');
  if (!isPlayer(move.player)) return refuse(bomb, 'bad-player');
  if (turn.status === 'lit') {
    return turn.holder === move.player ? { ok: true, bomb, turn } : refuse(bomb, 'held-by-another');
  }
  if (turn.status !== 'waiting') return refuse(bomb, OVER[turn.status]);
  // no passing to yourself
  if (bomb.turns[turn.hand - 1]?.holder === move.player) return refuse(bomb, 'own-pass');
  const lit: Turn = { ...turn, status: 'lit', holder: move.player, deadline: now + turnMs(turn.hand) };
  return { ok: true, bomb: replace(bomb, lit), turn: lit };
}

/** One answer per turn. Right: passed, and the next link exists. Wrong: it blows up. */
export function answer(current: Bomb, move: Move & { choice: string }, deps: Deps): Result {
  const now = deps.now();
  const { bomb, turn } = find(current, move, now);
  if (!turn) return refuse(bomb, 'unknown-turn');
  if (!isPlayer(move.player)) return refuse(bomb, 'bad-player');
  if (turn.status === 'waiting') return refuse(bomb, 'not-lit');
  if (turn.status === 'expired') return refuse(bomb, 'already-expired');
  if (turn.holder !== move.player) {
    return refuse(bomb, turn.status === 'lit' ? 'not-holder' : OVER[turn.status]);
  }
  if (turn.status === 'exploded' && turn.cause === 'timeout') return refuse(bomb, 'too-late');
  if (turn.status !== 'lit') return refuse(bomb, OVER[turn.status]);
  if (!turn.options.includes(move.choice)) return refuse(bomb, 'bad-choice');

  const right = deps.deck.isCorrect(turn.questionId, move.choice) !== Boolean(turn.flipped);
  const done: Turn = {
    ...turn,
    status: right ? 'passed' : 'exploded',
    choice: move.choice,
    endedAt: now,
    ...(right ? {} : { cause: 'wrong' as const }),
  };
  let next = replace(bomb, done);
  if (right && turn.hand + 1 < MAX_HANDS) {
    next = { ...next, turns: [...next.turns, newTurn(bomb.seed, turn.hand + 1, deps)] };
  }
  return { ok: true, bomb: next, turn: done };
}

/** Hands the next link to the player who has just answered, and to nobody else. Repeatable. */
export function passOn(current: Bomb, move: Move, deps: Deps): Result<{ next: string }> {
  const { bomb, turn } = find(current, move, deps.now());
  if (!turn) return refuse(bomb, 'unknown-turn');
  if (!isPlayer(move.player)) return refuse(bomb, 'bad-player');
  if (turn.holder !== move.player) return refuse(bomb, 'not-holder');
  if (turn.status !== 'passed') {
    return refuse(bomb, turn.status === 'exploded' ? 'already-exploded' : 'not-passed');
  }
  const next = bomb.turns[turn.hand + 1];
  return next ? { ok: true, bomb, turn, next: next.token } : refuse(bomb, 'chain-complete');
}

/** For the server's alarm: a time-out blows the lit turn up, a stale link expires. */
export function expire(current: Bomb, deps: Deps): Result {
  const bomb = settle(current, deps.now());
  const last = bomb.turns[bomb.turns.length - 1]!;
  if (bomb !== current) return { ok: true, bomb, turn: last };
  return refuse(bomb, last.status === 'waiting' || last.status === 'lit' ? 'not-due' : 'already-over');
}

export interface View {
  status: TurnStatus;
  hand: number;
  youHold: boolean;
  /** Hands that answered correctly so far in the whole chain. */
  survived: number;
  complete: boolean;
  /** Only for the holder of a lit turn. */
  question?: { id: string; options: readonly string[]; msLeft: number; flipped?: true };
}

/** What one browser may know: never another link's token, never a question before it is lit. */
export function view(current: Bomb, move: Move, now: number): View | undefined {
  const { bomb, turn } = find(current, move, now);
  if (!turn) return undefined;
  const survived = bomb.turns.filter((t) => t.status === 'passed').length;
  const youHold = turn.holder === move.player;
  return {
    status: turn.status,
    hand: turn.hand,
    youHold,
    survived,
    complete: survived === MAX_HANDS,
    ...(turn.status === 'lit' && youHold
      ? {
          question: {
            id: turn.questionId,
            options: turn.options,
            msLeft: Math.max(0, turn.deadline! - now),
            ...(turn.flipped ? { flipped: true as const } : {}),
          },
        }
      : {}),
  };
}
