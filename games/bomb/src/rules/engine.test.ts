import { beforeEach, describe, expect, it } from 'vitest';
import { seededRandom } from '../../../../shared/random';
import {
  BASE_MS, FLOOR_MS, GRACE_MS, LINK_TTL_MS, MAX_HANDS,
  answer, create, expire, light, passOn, settle, turnMs, view,
  type Bomb, type Deps, type Result,
} from './engine';

const ANA = 'player-ana-000000';
const BILU = 'player-bilu-00000';
const CHUTKI = 'player-chutki-000';

let now = 1_000_000;
let deps: Deps;

beforeEach(() => {
  now = 1_000_000;
  deps = {
    now: () => now,
    random: seededRandom(42),
    deck: {
      question: (_seed, hand) => `q${hand}`,
      options: () => ['b', 'a', 'c'],
      isCorrect: (_q, option) => option === 'a',
    },
  };
});

const last = (bomb: Bomb) => bomb.turns[bomb.turns.length - 1]!;

function ok<T>(result: Result<T>) {
  if (!result.ok) throw new Error(`refused: ${result.reason}`);
  return result;
}
const reason = (result: Result) => (result.ok ? 'ok' : result.reason);

/** A bomb whose first turn is lit by Ana. */
function litByAna() {
  const fresh = create(deps);
  const turn = fresh.turns[0]!.token;
  return { bomb: ok(light(fresh, { turn, player: ANA }, deps)).bomb, turn };
}

/** Ana has answered; the second link is waiting. */
function passedByAna() {
  const { bomb, turn } = litByAna();
  const passed = ok(answer(bomb, { turn, player: ANA, choice: 'a' }, deps)).bomb;
  return { bomb: passed, first: turn, second: last(passed).token };
}

describe('create', () => {
  it('makes one waiting turn with no clock running', () => {
    const bomb = create(deps);
    expect(bomb.turns).toHaveLength(1);
    expect(bomb.turns[0]).toMatchObject({ hand: 0, status: 'waiting', questionId: 'q0', openedAt: now });
    expect(bomb.turns[0]!.deadline).toBeUndefined();
    expect(bomb.turns[0]!.token).toMatch(/^[a-z2-9]{20}$/);
    expect(bomb.turns[0]!.token).not.toBe(bomb.id);
  });

  it('gives different bombs different ids and tokens', () => {
    const a = create(deps);
    const b = create(deps);
    expect(a.id).not.toBe(b.id);
    expect(a.turns[0]!.token).not.toBe(b.turns[0]!.token);
  });
});

describe('time per turn', () => {
  it('starts at 10 s, shortens, and never drops under 6 s', () => {
    expect(turnMs(0)).toBe(BASE_MS);
    expect(turnMs(1)).toBe(9_800);
    expect(turnMs(20)).toBe(FLOOR_MS);
    expect(turnMs(MAX_HANDS)).toBe(FLOOR_MS);
    for (let hand = 1; hand < MAX_HANDS; hand++) expect(turnMs(hand)).toBeLessThanOrEqual(turnMs(hand - 1));
  });
});

describe('light', () => {
  it('starts the clock for the first person only', () => {
    const { bomb, turn } = litByAna();
    expect(last(bomb)).toMatchObject({ status: 'lit', holder: ANA, deadline: now + 10_000 });
    const second = light(bomb, { turn, player: BILU }, deps);
    expect(reason(second)).toBe('held-by-another');
    expect(last(second.bomb).holder).toBe(ANA);
  });

  it('decides two people lighting at once by who the server hears first', () => {
    const fresh = create(deps);
    const turn = fresh.turns[0]!.token;
    const first = ok(light(fresh, { turn, player: BILU }, deps));
    const same = light(first.bomb, { turn, player: ANA }, deps);
    expect(reason(same)).toBe('held-by-another');
    expect(last(same.bomb)).toEqual(last(first.bomb));
  });

  it('gives no extra time on refresh', () => {
    const { bomb, turn } = litByAna();
    const deadline = last(bomb).deadline;
    now += 7_000;
    const again = ok(light(bomb, { turn, player: ANA }, deps));
    expect(again.turn.deadline).toBe(deadline);
    expect(view(again.bomb, { turn, player: ANA }, now)!.question!.msLeft).toBe(3_000);
  });

  it('refuses unknown links and bad player tokens', () => {
    const bomb = create(deps);
    expect(reason(light(bomb, { turn: 'nope', player: ANA }, deps))).toBe('unknown-turn');
    for (const player of ['', 'short', 'x'.repeat(65), 'has spaces in it here']) {
      expect(reason(light(bomb, { turn: bomb.turns[0]!.token, player }, deps))).toBe('bad-player');
    }
  });

  it('shows a used link as already passed, to everyone', () => {
    const { bomb, first } = passedByAna();
    expect(reason(light(bomb, { turn: first, player: ANA }, deps))).toBe('already-passed');
    expect(reason(light(bomb, { turn: first, player: BILU }, deps))).toBe('already-passed');
  });

  it('will not let you pass to yourself, but the bomb may come back later', () => {
    const { bomb, second } = passedByAna();
    expect(reason(light(bomb, { turn: second, player: ANA }, deps))).toBe('own-pass');
    let next = ok(light(bomb, { turn: second, player: BILU }, deps)).bomb;
    expect(last(next).deadline).toBe(now + 9_800);
    next = ok(answer(next, { turn: second, player: BILU, choice: 'a' }, deps)).bomb;
    expect(ok(light(next, { turn: last(next).token, player: ANA }, deps)).turn.hand).toBe(2);
  });

  it('refuses exploded and expired links', () => {
    const { bomb, turn } = litByAna();
    const boom = ok(answer(bomb, { turn, player: ANA, choice: 'b' }, deps)).bomb;
    expect(reason(light(boom, { turn, player: BILU }, deps))).toBe('already-exploded');
    const fresh = create(deps);
    now += LINK_TTL_MS;
    const stale = light(fresh, { turn: fresh.turns[0]!.token, player: ANA }, deps);
    expect(reason(stale)).toBe('already-expired');
    expect(last(stale.bomb).status).toBe('expired');
  });
});

describe('answer', () => {
  it('passes on a right answer and opens a new link', () => {
    const { bomb, first, second } = passedByAna();
    expect(bomb.turns[0]).toMatchObject({ status: 'passed', choice: 'a', endedAt: now });
    expect(last(bomb)).toMatchObject({ hand: 1, status: 'waiting', questionId: 'q1' });
    expect(second).not.toBe(first);
  });

  it('explodes on a wrong answer, with no new link', () => {
    const { bomb, turn } = litByAna();
    const result = ok(answer(bomb, { turn, player: ANA, choice: 'c' }, deps));
    expect(result.turn).toMatchObject({ status: 'exploded', cause: 'wrong' });
    expect(result.bomb.turns).toHaveLength(1);
  });

  it('accepts an answer inside the network allowance and no later', () => {
    const { bomb, turn } = litByAna();
    now += 10_000 + GRACE_MS;
    expect(reason(answer(bomb, { turn, player: ANA, choice: 'a' }, deps))).toBe('ok');
    now += 1;
    const late = answer(bomb, { turn, player: ANA, choice: 'a' }, deps);
    expect(reason(late)).toBe('too-late');
    expect(last(late.bomb)).toMatchObject({ status: 'exploded', cause: 'timeout' });
    expect(reason(answer(late.bomb, { turn, player: ANA, choice: 'a' }, deps))).toBe('too-late');
  });

  it('counts only the first answer', () => {
    const { bomb, first } = passedByAna();
    const again = answer(bomb, { turn: first, player: ANA, choice: 'b' }, deps);
    expect(reason(again)).toBe('already-passed');
    expect(again.bomb).toBe(bomb);
    const lit = litByAna();
    const boom = ok(answer(lit.bomb, { turn: lit.turn, player: ANA, choice: 'b' }, deps)).bomb;
    expect(reason(answer(boom, { turn: lit.turn, player: ANA, choice: 'a' }, deps))).toBe('already-exploded');
  });

  it('refuses answers from the wrong person, the wrong state or with an unknown option', () => {
    const fresh = create(deps);
    const turn = fresh.turns[0]!.token;
    expect(reason(answer(fresh, { turn, player: ANA, choice: 'a' }, deps))).toBe('not-lit');
    expect(reason(answer(fresh, { turn: 'zz', player: ANA, choice: 'a' }, deps))).toBe('unknown-turn');
    const { bomb, turn: lit } = litByAna();
    expect(reason(answer(bomb, { turn: lit, player: BILU, choice: 'a' }, deps))).toBe('not-holder');
    expect(reason(answer(bomb, { turn: lit, player: 'x', choice: 'a' }, deps))).toBe('bad-player');
    expect(reason(answer(bomb, { turn: lit, player: ANA, choice: 'z' }, deps))).toBe('bad-choice');
    expect(last(bomb).status).toBe('lit');
    const done = passedByAna();
    expect(reason(answer(done.bomb, { turn: done.first, player: BILU, choice: 'a' }, deps))).toBe('already-passed');
    now += LINK_TTL_MS;
    expect(reason(answer(fresh, { turn, player: ANA, choice: 'a' }, deps))).toBe('already-expired');
  });
});

describe('pass on', () => {
  it('gives the next link to the holder, again after a refresh', () => {
    const { bomb, first, second } = passedByAna();
    for (let i = 0; i < 2; i++) expect(ok(passOn(bomb, { turn: first, player: ANA }, deps)).next).toBe(second);
  });

  it('gives it to nobody else and only after a right answer', () => {
    const { bomb, first } = passedByAna();
    expect(reason(passOn(bomb, { turn: first, player: BILU }, deps))).toBe('not-holder');
    expect(reason(passOn(bomb, { turn: 'zz', player: ANA }, deps))).toBe('unknown-turn');
    expect(reason(passOn(bomb, { turn: first, player: '' }, deps))).toBe('bad-player');
    const lit = litByAna();
    expect(reason(passOn(lit.bomb, { turn: lit.turn, player: ANA }, deps))).toBe('not-passed');
    now += 60_000;
    expect(reason(passOn(lit.bomb, { turn: lit.turn, player: ANA }, deps))).toBe('already-exploded');
  });
});

describe('expire', () => {
  it('blows up a lit turn whose time and allowance are gone', () => {
    const { bomb } = litByAna();
    now += 10_000 + GRACE_MS;
    expect(reason(expire(bomb, deps))).toBe('not-due');
    now += 1;
    const result = ok(expire(bomb, deps));
    expect(result.turn).toMatchObject({ status: 'exploded', cause: 'timeout' });
    expect(reason(expire(result.bomb, deps))).toBe('already-over');
  });

  it('expires a link nobody lit within a day', () => {
    const bomb = create(deps);
    now += LINK_TTL_MS - 1;
    expect(reason(expire(bomb, deps))).toBe('not-due');
    now += 1;
    expect(ok(expire(bomb, deps)).turn.status).toBe('expired');
  });

  it('dates each new link from when it was opened', () => {
    now += LINK_TTL_MS - 1;
    const { bomb } = passedByAna();
    now += LINK_TTL_MS - 1;
    expect(last(settle(bomb, now)).status).toBe('waiting');
  });
});

describe('the whole chain', () => {
  it('ends at the cap with no further link', () => {
    let bomb = create(deps);
    for (let hand = 0; hand < MAX_HANDS; hand++) {
      const turn = last(bomb).token;
      const player = hand % 2 ? BILU : ANA;
      bomb = ok(light(bomb, { turn, player }, deps)).bomb;
      bomb = ok(answer(bomb, { turn, player, choice: 'a' }, deps)).bomb;
      now += 1_000;
    }
    expect(bomb.turns).toHaveLength(MAX_HANDS);
    expect(new Set(bomb.turns.map((t) => t.token)).size).toBe(MAX_HANDS);
    const end = last(bomb);
    expect(reason(passOn(bomb, { turn: end.token, player: end.holder! }, deps))).toBe('chain-complete');
    expect(view(bomb, { turn: end.token, player: CHUTKI }, now)).toMatchObject({ complete: true, survived: MAX_HANDS });
    expect(reason(expire(bomb, deps))).toBe('already-over');
  });

  it('never changes the bomb it was given, and survives a trip through JSON', () => {
    const fresh = create(deps);
    const copy = structuredClone(fresh);
    const turn = fresh.turns[0]!.token;
    const lit = ok(light(fresh, { turn, player: ANA }, deps)).bomb;
    answer(lit, { turn, player: ANA, choice: 'a' }, deps);
    expect(fresh).toEqual(copy);
    expect(last(lit).status).toBe('lit');
    const stored = JSON.parse(JSON.stringify(lit)) as Bomb;
    expect(reason(answer(stored, { turn, player: ANA, choice: 'a' }, deps))).toBe('ok');
  });
});

describe('view', () => {
  it('shows the question only to the holder while lit, and never another link', () => {
    const fresh = create(deps);
    const turn = fresh.turns[0]!.token;
    expect(view(fresh, { turn, player: ANA }, now)).toMatchObject({ status: 'waiting', youHold: false });
    expect(view(fresh, { turn, player: ANA }, now)!.question).toBeUndefined();
    const { bomb, turn: lit } = litByAna();
    expect(view(bomb, { turn: lit, player: ANA }, now)!.question).toEqual({ id: 'q0', options: ['b', 'a', 'c'], msLeft: 10_000 });
    expect(view(bomb, { turn: lit, player: BILU }, now)!.question).toBeUndefined();
    const done = passedByAna();
    expect(JSON.stringify(view(done.bomb, { turn: done.first, player: ANA }, now))).not.toContain(done.second);
    expect(view(done.bomb, { turn: 'zz', player: ANA }, now)).toBeUndefined();
    now += 60_000;
    expect(view(bomb, { turn: lit, player: ANA }, now)!.status).toBe('exploded');
  });
});
