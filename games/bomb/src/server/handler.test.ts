import { beforeEach, describe, expect, it } from 'vitest';
import { seededRandom } from '../../../../shared/random';
import { GRACE_MS, LINK_TTL_MS, type Deps } from '../rules/engine';
import { flipped } from '../rules/flip';
import { ANSWERS } from './answers';
import { fakeBombs } from './fake';
import { KEEP_MS } from './object';

const ORIGIN = 'https://example.test';
const ANA = 'player-ana-000000';
const BILU = 'player-bilu-00000';

let now = 1_000_000;
let bombs: ReturnType<typeof fakeBombs>;
/** every response body, to prove no answer ever leaves */
let said: string[] = [];

beforeEach(() => {
  now = 1_000_000;
  said = [];
  bombs = fakeBombs({ now: () => now });
});

function request(path: string, body: unknown, init: { method?: string; headers?: Record<string, string> } = {}) {
  const method = init.method ?? 'POST';
  return new Request(`${ORIGIN}/api/bomb/${path}`, {
    method,
    headers: { Origin: ORIGIN, 'Sec-Fetch-Site': 'same-origin', ...init.headers },
    body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
}

async function call(path: string, body: unknown, init?: Parameters<typeof request>[2]) {
  const response = await bombs.handle(request(path, body, init));
  const text = await response.text();
  said.push(text);
  return { status: response.status, ...JSON.parse(text) };
}

const bombOf = (id: string) => bombs.stored.get(id)!.data.get('bomb') as import('../rules/engine').Bomb;
const lastTurn = (id: string) => bombOf(id).turns.at(-1)!;

/** The right (or a wrong) choice for the newest turn, under its own rule. */
function choice(id: string, right = true): string {
  const turn = lastTurn(id);
  const sensible = String(ANSWERS[turn.questionId as keyof typeof ANSWERS]);
  const good = turn.options.filter((o) => (o === sensible) !== Boolean(turn.flipped));
  return right ? good[0]! : turn.options.find((o) => !good.includes(o))!;
}

async function start() {
  const made = await call('new', { player: ANA });
  return { made, id: made.bomb as string, turn: made.turn as string };
}

describe('new', () => {
  it('makes and lights a bomb in one call, and sets one alarm a week on', async () => {
    const { made, id } = await start();
    expect(made.status).toBe(200);
    expect(made.view).toMatchObject({ status: 'lit', hand: 0, youHold: true });
    expect(made.view.question.msLeft).toBe(10_000);
    expect(made.view.question.options).toHaveLength(3);
    expect(bombs.stored.get(id)!.alarm).toBe(now + KEEP_MS);
  });

  it('uses fresh random ids and tokens', async () => {
    const a = await start();
    const b = await start();
    expect(a.id).not.toBe(b.id);
    expect(a.turn).not.toBe(b.turn);
    expect(a.id).toMatch(/^[a-z2-9]{20}$/);
  });
});

describe('the server owns the clock', () => {
  it('gives no extra time on refresh, by light or again', async () => {
    const { id, turn } = await start();
    now += 7_000;
    for (const path of ['light', 'again']) {
      const seen = await call(path, { bomb: id, turn, player: ANA });
      expect(seen.view.question.msLeft).toBe(3_000);
    }
  });

  it('refuses a late answer, saves the explosion and reports the chain', async () => {
    const { id, turn } = await start();
    const right = choice(id);
    now += 10_000 + GRACE_MS + 1;
    const late = await call('answer', { bomb: id, turn, player: ANA, choice: right });
    expect(late).toMatchObject({ ok: false, reason: 'too-late', chain: 'exploded', summary: { cause: 'timeout', hands: 1, survived: 0, ms: 10_000 } });
    expect(late.summary.brand).toHaveLength(2);
    expect(lastTurn(id).status).toBe('exploded');
  });

  it('settles a time-out when anyone comes back', async () => {
    const { id, turn } = await start();
    now += 60_000;
    expect(await call('again', { bomb: id, turn, player: ANA })).toMatchObject({ ok: true, chain: 'exploded', view: { status: 'exploded' } });
    expect(lastTurn(id).status).toBe('exploded');
  });
});

describe('passing on', () => {
  it('gives the next link to the holder only, again after a refresh or a repeat', async () => {
    const { id, turn } = await start();
    const right = choice(id);
    const passed = await call('answer', { bomb: id, turn, player: ANA, choice: right });
    expect(passed).toMatchObject({ ok: true, chain: 'running', view: { status: 'passed' } });
    expect(passed.next).toBe(lastTurn(id).token);

    const double = await call('answer', { bomb: id, turn, player: ANA, choice: choice(id, false) });
    expect(double).toMatchObject({ ok: false, reason: 'already-passed', chain: 'running', next: passed.next });
    expect((await call('again', { bomb: id, turn, player: ANA })).next).toBe(passed.next);
    for (const path of ['light', 'again']) {
      const other = await call(path, { bomb: id, turn, player: BILU });
      expect(other.next).toBeUndefined();
      expect(JSON.stringify(other)).not.toContain(passed.next);
    }
    expect((await call('light', { bomb: id, turn: passed.next, player: ANA })).reason).toBe('own-pass');
    expect(lastTurn(id).status).toBe('waiting');
  });

  it('lets only one of two people light at once', async () => {
    const { id, turn } = await start();
    const right = choice(id);
    const next = (await call('answer', { bomb: id, turn, player: ANA, choice: right })).next;
    const [a, b] = await Promise.all([BILU, 'player-chutki-000'].map((player) => call('light', { bomb: id, turn: next, player })));
    expect([a.ok, b.ok].sort()).toEqual([false, true]);
    const loser = a.ok ? b : a;
    expect(loser.reason).toBe('held-by-another');
    expect(loser.view.question).toBeUndefined();
  });

  it('refuses the wrong player', async () => {
    const { id, turn } = await start();
    const no = await call('answer', { bomb: id, turn, player: BILU, choice: '0' });
    expect(no).toMatchObject({ ok: false, reason: 'not-holder' });
    expect(no.view.question).toBeUndefined();
    expect(lastTurn(id).status).toBe('lit');
  });

  it('tells the one who passed that it blew up later', async () => {
    const { id, turn } = await start();
    const next = (await call('answer', { bomb: id, turn, player: ANA, choice: choice(id) })).next;
    await call('light', { bomb: id, turn: next, player: BILU });
    now += 5_000;
    await call('answer', { bomb: id, turn: next, player: BILU, choice: choice(id, false) });
    const back = await call('again', { bomb: id, turn, player: ANA });
    expect(back).toMatchObject({ chain: 'exploded', summary: { hands: 2, survived: 1, ms: 5_000, cause: 'wrong' } });
  });
});

describe('the flipped rule', () => {
  it('comes from the third hand, about one hand in three, never twice running', () => {
    let count = 0;
    let total = 0;
    for (let seed = 0; seed < 600; seed++) {
      expect(flipped(seed, 0) || flipped(seed, 1)).toBe(false);
      for (let hand = 2; hand < 30; hand++) {
        total++;
        if (flipped(seed, hand)) {
          count++;
          expect(flipped(seed, hand - 1)).toBe(false);
        }
      }
    }
    expect(count / total).toBeGreaterThan(0.29);
    expect(count / total).toBeLessThan(0.38);
  });

  it('turns right and wrong round, and tells only the holder which rule applies', async () => {
    let checked = 0;
    for (let seed = 1; checked < 2 && seed < 40; seed++) {
      bombs = fakeBombs({ now: () => now, random: seededRandom(seed) } satisfies Partial<Deps>);
      const { id, turn } = await start();
      let token = turn;
      let player = ANA;
      for (let hand = 0; hand < 12; hand++) {
        const lit = await call('light', { bomb: id, turn: token, player });
        const current = lastTurn(id);
        expect(lit.view.question.flipped).toBe(current.flipped);
        const sensible = String(ANSWERS[current.questionId as keyof typeof ANSWERS]);
        if (current.flipped) {
          const silly = current.options.filter((o) => o !== sensible);
          expect(silly).toHaveLength(2);
          const explode = checked === 1;
          const picked = explode ? sensible : silly[hand % 2]!;
          const result = await call('answer', { bomb: id, turn: token, player, choice: picked });
          expect(result.view.status).toBe(explode ? 'exploded' : 'passed');
          checked++;
          break;
        }
        token = (await call('answer', { bomb: id, turn: token, player, choice: sensible })).next;
        player = player === ANA ? BILU : ANA;
      }
    }
    expect(checked).toBe(2);
  });
});

describe('old and unknown links', () => {
  it('expires a link nobody lit', async () => {
    const { id, turn } = await start();
    const next = (await call('answer', { bomb: id, turn, player: ANA, choice: choice(id) })).next;
    now += LINK_TTL_MS;
    expect(await call('light', { bomb: id, turn: next, player: BILU })).toMatchObject({ ok: false, reason: 'already-expired', chain: 'expired' });
  });

  it('forgets the bomb when the alarm rings', async () => {
    const { id, turn } = await start();
    await bombs.object(id).alarm();
    expect(bombs.stored.has(id)).toBe(false);
    expect(await call('again', { bomb: id, turn, player: ANA })).toMatchObject({ status: 404, error: 'gone' });
  });

  it('stores nothing for an unknown bomb', async () => {
    const unknown = 'a'.repeat(20);
    for (const path of ['light', 'again']) {
      expect(await call(path, { bomb: unknown, turn: unknown, player: ANA })).toMatchObject({ status: 404, error: 'gone' });
    }
    expect((await call('answer', { bomb: unknown, turn: unknown, player: ANA, choice: '1' })).status).toBe(404);
    expect(bombs.stored.size).toBe(0);
  });

  it('says nothing about a turn that is not in the bomb', async () => {
    const { id } = await start();
    const seen = await call('again', { bomb: id, turn: 'b'.repeat(20), player: ANA });
    expect(seen).toMatchObject({ status: 404, error: 'gone' });
    expect(seen.view).toBeUndefined();
  });
});

describe('what gets in', () => {
  const good = { bomb: 'a'.repeat(20), turn: 'a'.repeat(20), player: ANA };

  it('refuses garbage without storing anything', async () => {
    const bad: [string, unknown][] = [
      ['new', ''], ['new', 'not json'], ['new', '[]'], ['new', 'null'], ['new', '"x"'], ['new', {}],
      ['new', { player: 5 }], ['new', { player: 'short' }], ['new', { player: ANA, name: 'Ana' }],
      ['light', { ...good, bomb: 'A'.repeat(20) }], ['light', { ...good, turn: ['x'] }], ['light', { bomb: good.bomb, player: ANA }],
      ['answer', good], ['answer', { ...good, choice: 1 }], ['answer', { ...good, choice: 'the sensible one' }],
      ['again', { ...good, __proto__x: 1 }],
    ];
    for (const [path, body] of bad) expect((await call(path, body)).status, JSON.stringify(body)).toBe(400);
    expect((await call('new', { player: ANA, pad: 'x'.repeat(3000) })).status).toBe(413);
    expect(bombs.stored.size).toBe(0);
  });

  it('takes POST from our own pages only', async () => {
    expect((await call('new', '', { method: 'GET' })).status).toBe(405);
    expect((await call('new', { player: ANA }, { headers: { 'Sec-Fetch-Site': 'cross-site' } })).status).toBe(403);
    const bare = new Request(`${ORIGIN}/api/bomb/new`, { method: 'POST', body: JSON.stringify({ player: ANA }) });
    expect((await bombs.handle(bare)).status).toBe(403);
    expect((await call('nothing', {})).status).toBe(404);
    expect((await call('__proto__', {})).status).toBe(404);
    expect(bombs.stored.size).toBe(0);
  });
});

describe('what goes out', () => {
  it('never holds an answer, a seed, another player or a question before it is lit', async () => {
    const { id, turn } = await start();
    const next = (await call('answer', { bomb: id, turn, player: ANA, choice: choice(id) })).next;
    await call('again', { bomb: id, turn: next, player: BILU });
    await call('light', { bomb: id, turn: next, player: BILU });
    await call('light', { bomb: id, turn: next, player: ANA });
    await call('answer', { bomb: id, turn: next, player: BILU, choice: choice(id, false) });
    const all = said.join('\n');
    for (const word of ['"seed"', 'answer"', 'correct', 'sensible', '"holder"', '"choice"', '"turns"', 'questionId', ANA, BILU]) {
      expect(all, word).not.toContain(word);
    }
    // a view's question is only ids, the time left and the rule
    for (const text of said) {
      const { view } = JSON.parse(text);
      if (view?.question) expect(Object.keys(view.question).filter((k) => k !== 'flipped')).toEqual(['id', 'options', 'msLeft']);
    }
    expect(JSON.parse(said[2]!).view.question).toBeUndefined();
  });
});
