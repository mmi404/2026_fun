import { describe, expect, it } from 'vitest';
import { fakeStore } from '../../server/fake.ts';
import { createRouter } from '../../server/router.ts';
import { api } from './server.ts';
import { canonical, cardKey } from './src/flowers/client.ts';
import { CONDOLENCES, FLOWER_IDS, WORD_IDS } from './src/flowers/list.ts';
import { CAP, createWreath, LATEST, LIFE_MS, type WreathStorage } from './wreath.ts';

const ORIGIN = 'https://site.example';
const KEY = 'abcdefghijklmnopqrstuv';
const device = (n: number) => `device-${String(n).padStart(12, '0')}`;

/** One object for each name, counting what it writes. */
function setup(wired = true) {
  const objects = new Map<string, ReturnType<typeof object>>();
  function object() {
    const data = new Map<string, string>();
    const rows = { written: 0, alarm: 0 as number };
    const storage: WreathStorage = {
      kv: {
        get: (key) => (data.has(key) ? JSON.parse(data.get(key)!) : undefined),
        put: (key, value) => void (data.set(key, JSON.stringify(value)), rows.written++),
      },
      setAlarm: (at) => void ((rows.alarm = at), rows.written++),
      deleteAll: () => data.clear(),
    };
    const wreath = createWreath(storage, () => 1000);
    return { data, rows, wreath, read: async () => wreath.read(), leave: async (...a: Parameters<typeof wreath.leave>) => wreath.leave(...a) };
  }
  const get = (name: string) => objects.get(name) ?? objects.set(name, object()).get(name)!;
  const store = fakeStore();
  const route = createRouter([api], () => store);
  const env = (wired ? { WREATH: { idFromName: (n: string) => n, get } } : {}) as unknown as Env;
  const call = async (path: string, init: RequestInit = {}) => {
    const reply = await route(new Request(`${ORIGIN}/api/funeral/${path}`, init), env);
    return { status: reply.status, body: (await reply.json()) as Record<string, any> };
  };
  const post = (body: unknown, key = KEY, headers: Record<string, string> = { 'Sec-Fetch-Site': 'same-origin' }) =>
    call(`flowers/${key}`, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers });
  const lay = (n: number, key = KEY) => post({ flower: 'rose', words: 'plan', device: device(n) }, key);
  return { call, post, lay, get, objects };
}

describe('the wreath', () => {
  it('is empty for an unknown card, and reading it stores nothing', async () => {
    const { call, get } = setup();
    const reply = await call(`flowers/${KEY}`);
    expect(reply.body).toMatchObject({ total: 0, flowers: [] });
    expect(get(KEY).data.size).toBe(0);
    expect(get(KEY).rows).toEqual({ written: 0, alarm: 0 });
  });

  it('takes a flower in two rows, then one, and sets one alarm for sixty days on', async () => {
    const { lay, get } = setup();
    expect((await lay(1)).body).toMatchObject({ total: 1, mine: { flower: 'rose', words: 'plan', seq: 1 } });
    expect(get(KEY).rows).toEqual({ written: 2, alarm: 1000 + LIFE_MS });
    await lay(2);
    expect(get(KEY).rows).toEqual({ written: 3, alarm: 1000 + LIFE_MS });
    get(KEY).wreath.expire();
    expect(get(KEY).wreath.read()).toEqual({ total: 0, flowers: [] });
  });

  it('gives one flower to a device, and a repeat returns the first', async () => {
    const { post, lay, get } = setup();
    await lay(1);
    const again = await post({ flower: 'lily', words: 'week', device: device(1) });
    expect(again.body).toMatchObject({ total: 1, mine: { flower: 'rose', words: 'plan', seq: 1 } });
    expect(get(KEY).rows.written).toBe(2);
  });

  it('never sends a token back', async () => {
    const { call, lay } = setup();
    const posted = JSON.stringify((await lay(1)).body);
    const read = JSON.stringify((await call(`flowers/${KEY}`)).body);
    expect(posted + read).not.toContain('device');
  });

  it('counts two hundred at once exactly, and shows the latest forty', async () => {
    const { call, lay } = setup();
    const replies = await Promise.all(Array.from({ length: 200 }, (_, n) => lay(n)));
    expect(new Set(replies.map((r) => r.body.mine.seq)).size).toBe(200);
    const { body } = await call(`flowers/${KEY}`);
    expect(body.total).toBe(200);
    expect(body.flowers).toHaveLength(LATEST);
    expect(body.flowers[0].seq).toBe(200);
  });

  it('stores no more than the cap, and goes on counting', async () => {
    const { lay, get } = setup();
    for (let n = 0; n < CAP + 5; n++) await lay(n);
    const stored = JSON.parse(get(KEY).data.get('wreath')!);
    expect([stored.total, stored.list.length]).toEqual([CAP + 5, CAP]);
    expect(get(KEY).data.get('wreath')!.length).toBeLessThan(100_000);
  });

  it.each([
    [{ flower: 'cactus', words: 'plan', device: device(1) }, 'unknown-id'],
    [{ flower: 'rose', words: 'You had it coming, Rahim', device: device(1) }, 'unknown-id'],
    [{ flower: 'rose', words: 'plan', device: device(1), name: 'Rahim' }, 'bad-body'],
    [{ flower: 'rose', words: 'plan' }, 'bad-body'],
    [{ flower: 'rose', words: 'plan', device: 'short' }, 'bad-device'],
    [{ flower: 'rose', words: 'plan', device: '<script>alert(1)</script>' }, 'bad-device'],
    [{ flower: 'rose', words: '__proto__', device: device(1) }, 'unknown-id'],
    [{ flower: ['rose'], words: 'plan', device: device(1) }, 'unknown-id'],
    ['not json', 'bad-json'],
    ['[1]', 'bad-body'],
  ])('refuses %j and stores nothing', async (body, error) => {
    const { post, get } = setup();
    expect(await post(body)).toMatchObject({ status: 400, body: { error } });
    expect(get(KEY).data.size).toBe(0);
  });

  it('refuses writes from elsewhere, long bodies, odd keys and other methods', async () => {
    const { post, call } = setup();
    const good = { flower: 'rose', words: 'plan', device: device(1) };
    expect((await post(good, KEY, {})).status).toBe(403);
    expect((await post(`{"x":"${'a'.repeat(3000)}"}`)).status).toBe(413);
    for (const key of ['short', `${KEY}x`, 'abc%20efghijklmnopqrstu']) expect((await call(`flowers/${key}`)).status).toBe(404);
    expect((await call(`flowers/${KEY}`, { method: 'DELETE' })).status).toBe(405);
  });

  it('answers 503 until the object is wired in', async () => {
    expect((await setup(false).call(`flowers/${KEY}`)).status).toBe(503);
  });

  it('keeps the four numbers and no others', async () => {
    const { call } = setup();
    const send = (body: string) => call('tally', { method: 'POST', body, headers: { 'Sec-Fetch-Site': 'same-origin' } });
    expect((await send('{"made":1,"shared":1,"invited":1,"flowers":1}')).status).toBe(200);
    expect((await send('{"gym":1}')).status).toBe(400);
    expect((await call('counts')).body.counts).toEqual({ made: 1, shared: 1, invited: 1, flowers: 1 });
  });
});

describe('the address of a wreath', () => {
  const card = { text: 'Go to the gym', id: 'gym-1', salt: 'c2FsdHk5' };

  it('is 128 bits that show nothing of the words', async () => {
    const key = (await cardKey(canonical(card)))!;
    expect(key).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(key.toLowerCase()).not.toContain('gym');
    expect(Buffer.from(canonical(card)).toString('base64url')).not.toContain(key);
  });

  it('is the same in both languages, and differs with the salt', async () => {
    const same = { ...card, lang: 'bn' as const, confirmed: false };
    expect(canonical(same)).toBe(canonical(card));
    expect(await cardKey(canonical({ ...card, salt: 'b3RoZXI5' }))).not.toBe(await cardKey(canonical(card)));
  });
});

it('has six flowers and sixteen things to say, each in both languages, none about religion', () => {
  expect([FLOWER_IDS.length, WORD_IDS.length]).toEqual([6, 16]);
  for (const { en, bn } of Object.values(CONDOLENCES)) {
    expect(bn).toMatch(/[\u0980-\u09ff]/);
    expect(`${en} ${bn}`).not.toMatch(/\b(god|heaven|pray\w*|soul|bless\w*|rest in peace)\b|আল্লাহ|ভগবান|ঈশ্বর|আত্মা|স্বর্গ|জান্নাত|দোয়া|প্রার্থনা/i);
  }
});
