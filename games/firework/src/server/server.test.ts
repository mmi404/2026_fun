import { describe, expect, test } from 'vitest';
import { api, FireworkSky } from '../../server';
import { createHandler } from './handler';
import { memoryStorage } from './memory';
import { DRAW_MAX, MESSAGES, midnightOf, openZone, SHELLS, ZONE_IDS } from './rules';
import { createStore, LIMITS, sample } from './store';

const ORIGIN = 'https://site.example';
const DHAKA = 360;
const token = (i: number) => i.toString(16).padStart(32, '0');

const FREE = { minute: Infinity, day: Infinity };

function server(start = midnightOf(DHAKA) - 3_600_000, limits = FREE) {
  const storage = memoryStorage();
  const clock = { now: start };
  const store = createStore(storage, () => clock.now, limits);
  const handle = createHandler(store, () => clock.now);
  const call = async (path: string, init?: RequestInit) => {
    const response = await handle(new Request(`${ORIGIN}/api/firework/${path}`, init));
    const text = await response.text();
    return { status: response.status, headers: response.headers, text, body: JSON.parse(text) as Record<string, any> };
  };
  const post = (wish: unknown, headers: Record<string, string> = { 'Sec-Fetch-Site': 'same-origin' }) =>
    call('order', { method: 'POST', headers, body: typeof wish === 'string' ? wish : JSON.stringify(wish) });
  const order = (i: number, zone = DHAKA) => post({ shell: SHELLS[i % 8], message: MESSAGES[i % 12], zone, player: token(i) });
  return { storage, clock, store, call, post, order };
}

const good = { shell: 'willow', message: 'sleep', zone: DHAKA, player: token(1) };

describe('ordering', () => {
  test('200 orders at once: numbers from 1, none twice, none missing, two rows each', async () => {
    const { order, storage } = server();
    const replies = await Promise.all(Array.from({ length: 200 }, (_, i) => order(i + 1, ZONE_IDS[i % 14]!)));
    expect(replies.every((r) => r.status === 200)).toBe(true);
    expect(replies.map((r) => r.body.number).sort((a, b) => a - b)).toEqual(Array.from({ length: 200 }, (_, i) => i + 1));
    // two rows an order, and one for the day
    expect(storage.writes()).toBe(401);
  });

  test('a second order from the same device is the first one again, and writes nothing', async () => {
    const { post, storage } = server();
    const first = await post(good);
    const again = await post({ ...good, shell: 'ring', message: 'seat', zone: 0 });
    expect(again.body).toMatchObject({ number: first.body.number, shell: 'willow', message: 'sleep', zone: DHAKA, repeat: true });
    expect(first.body.repeat).toBe(false);
    expect(storage.writes()).toBe(3);
  });

  test.each([
    ['bad-shell', { ...good, shell: 'rocket' }],
    ['bad-message', { ...good, message: 'Happy new year from Rahim!' }],
    ['bad-zone', { ...good, zone: 361 }],
    ['bad-zone', { ...good, zone: '360' }],
    ['bad-player', { ...good, player: 'me@example.com' }],
    ['bad-player', { ...good, player: 7 }],
    ['bad-body', { ...good, name: 'Rahim' }],
    ['bad-body', { shell: 'willow', message: 'sleep', zone: DHAKA }],
    ['bad-body', [good]],
    ['bad-json', 'free text'],
  ])('refuses %s, and no number is spent', async (code, wish) => {
    const { post, storage } = server();
    const reply = await post(wish);
    expect([reply.status, reply.body.error]).toEqual([400, code]);
    expect(storage.writes()).toBe(0);
    expect((await post(good)).body.number).toBe(1);
  });

  test('only our own pages, small bodies, and the right methods', async () => {
    const { post, call } = server();
    expect((await post(good, {})).status).toBe(403);
    expect((await post(good, { 'Sec-Fetch-Site': 'cross-site' })).status).toBe(403);
    expect((await post(`{"x":"${'a'.repeat(600)}"}`)).status).toBe(413);
    expect((await call('order')).status).toBe(405);
    expect((await call('sky/360', { method: 'POST' })).status).toBe(405);
    for (const path of ['sky/361', 'sky/', 'sky/x', 'counts']) expect((await call(path)).status).toBe(404);
  });

  test('121 s before midnight it is taken, 119 s before it joins the next', async () => {
    const at = midnightOf(DHAKA);
    const s = server(at - 121_000);
    expect((await s.order(1)).body.zone).toBe(DHAKA);
    s.clock.now = at - 119_000;
    expect((await s.order(2)).body.zone).toBe(345);
    s.clock.now = at + 5_000;
    expect((await s.order(3)).body.zone).toBe(345);
    // a zone still to come is left as chosen
    expect((await s.order(4, -600)).body.zone).toBe(-600);
    s.clock.now = midnightOf(345) - 1000;
    expect((await s.order(5)).body.zone).toBe(330);
  });

  test('after the last zone ordering closes, but a repeat is still answered', async () => {
    const s = server(midnightOf(-660) - 120_000);
    expect((await s.order(1, 840)).body.zone).toBe(-660);
    s.clock.now += 1;
    const late = await s.order(2);
    expect([late.status, late.body.error]).toEqual([410, 'closed']);
    expect((await s.order(1)).body).toMatchObject({ number: 1, repeat: true });
    expect(openZone(840, s.clock.now)).toBeNull();
    expect(s.storage.writes()).toBe(3);
  });

  test('a failed write spends no number', async () => {
    const s = server();
    const real = s.storage.transactionSync;
    s.storage.transactionSync = () => {
      throw new Error('full');
    };
    expect((await s.order(1)).status).toBe(500);
    s.storage.transactionSync = real;
    expect((await s.order(2)).body.number).toBe(1);
  });

  test('numbers carry on after the object is restarted', async () => {
    const s = server();
    await s.order(1);
    await s.order(2, -600);
    const reborn = createStore(s.storage, () => s.clock.now);
    expect(reborn.order({ shell: 'ring', message: 'seat', zone: DHAKA, player: token(3) })).toMatchObject({ number: 3 });
  });
});

describe('the brake', () => {
  const start = Date.parse('2026-12-30T10:00:00Z');

  test('120 a minute: the next is turned away politely and writes nothing', async () => {
    const s = server(start, LIMITS);
    const replies = await Promise.all(Array.from({ length: 125 }, (_, i) => s.order(i + 1)));
    expect(replies.filter((r) => r.status === 200)).toHaveLength(120);
    const late = replies.at(-1)!;
    expect([late.status, late.body.error, late.headers.get('Retry-After')]).toEqual([429, 'busy', '60']);
    expect(s.storage.writes()).toBe(241);
    // what is already in the book is still answered and still shown
    expect((await s.order(1)).body).toMatchObject({ number: 1, repeat: true });
    expect((await s.call('sky/360')).body.total).toBe(120);
    s.clock.now += 60_000;
    expect((await s.order(125)).body.number).toBe(121);
  });

  test('a day’s cap holds across a restart and lifts at 00:00 UTC', async () => {
    const limits = { minute: Infinity, day: 5 };
    const s = server(start, limits);
    for (let i = 1; i <= 5; i++) expect((await s.order(i)).status).toBe(200);
    expect((await s.order(6)).status).toBe(429);
    const reborn = createStore(s.storage, () => s.clock.now, limits);
    const wish = { shell: 'ring', message: 'seat', zone: DHAKA, player: token(7) } as const;
    expect(reborn.order(wish)).toBe('busy');
    s.clock.now = Date.parse('2026-12-31T00:00:01Z');
    expect(reborn.order(wish)).toMatchObject({ number: 6 });
  });

  test('the shares of the free plan it promises', () => {
    // orders at most a fifth of the 100,000 rows, and a script needs over an hour to fill a day
    expect(LIMITS.day * 2).toBeLessThanOrEqual(20_000);
    expect(LIMITS.day / LIMITS.minute).toBeGreaterThan(60);
  });
});

describe('the sky', () => {
  test('before the freeze only the total; then a list that never changes', async () => {
    const at = midnightOf(DHAKA);
    const s = server(at - 3_600_000);
    for (let i = 1; i <= 3; i++) await s.order(i);
    const early = await s.call('sky/360');
    expect(early.body).toEqual({ zone: DHAKA, frozen: false, total: 3, now: s.clock.now });
    expect(early.headers.get('Cache-Control')).toBe('no-store');
    s.clock.now = at - 119_000;
    const frozen = await s.call('sky/360');
    expect(frozen.headers.get('Cache-Control')).toBe('public, max-age=86400');
    expect(frozen.body).toMatchObject({ frozen: true, total: 3, draw: [[1, 1, 1], [2, 2, 2], [3, 3, 3]] });
    expect(frozen.body.shells.reduce((a: number, b: number) => a + b)).toBe(3);
    const writes = s.storage.writes();
    await s.order(4);
    s.clock.now = at + 86_400_000;
    expect((await s.call('sky/360')).text).toBe(frozen.text);
    // nor after a restart
    const reborn = createStore(s.storage, () => s.clock.now);
    expect(JSON.stringify(reborn.sky(DHAKA))).toBe(frozen.text);
    // the fourth order wrote its two rows, the list was written once
    expect(s.storage.writes()).toBe(writes + 2);
  });

  test('no token ever comes back', async () => {
    const s = server();
    const replies = [];
    for (let i = 1; i <= 5; i++) replies.push(await s.order(i));
    replies.push(await s.order(1));
    replies.push(await s.call('sky/360'));
    s.clock.now = midnightOf(DHAKA);
    replies.push(await s.call('sky/360'));
    for (const reply of replies) {
      expect(reply.text).not.toContain('player');
      expect(reply.text).not.toMatch(/[0-9a-f]{32}/);
    }
  });

  test('more than sixty: a fair seeded sample, with true totals', async () => {
    const s = server();
    for (let i = 1; i <= 200; i++) await s.order(i);
    s.clock.now = midnightOf(DHAKA);
    const sky = (await s.call('sky/360')).body;
    expect(sky.total).toBe(200);
    expect(sky.draw).toHaveLength(DRAW_MAX);
    expect(new Set(sky.draw.map((d: number[]) => d[0])).size).toBe(DRAW_MAX);
    expect(sky.messages.reduce((a: number, b: number) => a + b)).toBe(200);

    // over many seeds every place in the list is picked about equally often
    const list = Array.from({ length: 200 }, (_, i) => i);
    const picks = new Array(200).fill(0);
    for (let seed = 0; seed < 4000; seed++) for (const i of sample(list, 60, seed)) picks[i]++;
    // expected 1200 each, standard deviation about 29
    expect(Math.min(...picks)).toBeGreaterThan(1050);
    expect(Math.max(...picks)).toBeLessThan(1350);
    expect(sample(list, 60, 9)).toEqual(sample(list, 60, 9));
  });
});

describe('the Worker side', () => {
  test('forwards to the one object and survives its failure', async () => {
    const object = new FireworkSky({ storage: memoryStorage() });
    const names: string[] = [];
    const env = {
      SKY: {
        idFromName: (name: string) => (names.push(name), name),
        get: () => ({ fetch: (r: Request) => object.fetch(r) }),
      },
    };
    const request = new Request(`${ORIGIN}/api/firework/sky/840`);
    const reply = await api.handle(request, { env, path: 'sky/840' });
    expect([reply.status, names]).toEqual([200, ['sky']]);
    const broken = { SKY: { ...env.SKY, get: () => ({ fetch: () => Promise.reject(new Error('over the limit')) }) } };
    expect((await api.handle(request, { env: broken, path: 'sky/840' })).status).toBe(500);
  });
});
