import { describe, expect, test } from 'vitest';
import { api as trial } from '../games/trial/server.ts';
import { createRouter } from './router.ts';
import { fakeStore } from './fake.ts';
import { readBody } from './http.ts';

const ORIGIN = 'https://site.example';

function setup() {
  const stores = new Map<string, ReturnType<typeof fakeStore>>();
  const route = createRouter([trial], (_, game) => stores.get(game) ?? stores.set(game, fakeStore()).get(game)!);
  const call = async (path: string, init: RequestInit = {}) => {
    const reply = await route(new Request(`${ORIGIN}${path}`, init), {} as Env);
    return { status: reply.status, headers: reply.headers, body: (await reply.json()) as Record<string, any> };
  };
  const post = (body: string, headers: Record<string, string> = { 'Sec-Fetch-Site': 'same-origin' }) =>
    call('/api/trial/tally', { method: 'POST', body, headers });
  const counts = async () => (await call('/api/trial/counts')).body.counts;
  return { call, post, counts };
}

describe('trial counters', () => {
  test('adds up, and one read returns every counter', async () => {
    const { post, counts } = setup();
    expect(await counts()).toEqual({ summons: 0, confessions: 0, cards: 0, suits: 0 });
    expect((await post('{"confessions":2,"cards":1}')).status).toBe(200);
    await post('{"confessions":1,"suits":3}');
    expect(await counts()).toEqual({ summons: 0, confessions: 3, cards: 1, suits: 3 });
  });

  test('one request adds only so much', async () => {
    const { post, counts } = setup();
    await post('{"summons":1000000}');
    expect((await counts()).summons).toBe(10);
  });

  test.each([
    ['{"confessions":"I ate the cake"}', 'bad-number'],
    ['{"I ate the cake":1}', 'unknown-counter'],
    ['{"confessions":-5}', 'bad-number'],
    ['{"confessions":1.5}', 'bad-number'],
    ['{"confessions":1,"name":1}', 'unknown-counter'],
    ['{"__proto__":1}', 'unknown-counter'],
    ['[1]', 'bad-body'],
    ['{}', 'empty'],
    ['not json', 'bad-json'],
  ])('refuses %s whole', async (body, code) => {
    const { post, counts } = setup();
    const reply = await post(body);
    expect([reply.status, reply.body.error]).toEqual([400, code]);
    expect(Object.values(await counts())).toEqual([0, 0, 0, 0]);
  });

  test('only our own pages may write', async () => {
    const { post } = setup();
    expect((await post('{"cards":1}', {})).status).toBe(403);
    expect((await post('{"cards":1}', { 'Sec-Fetch-Site': 'cross-site', Origin: ORIGIN })).status).toBe(403);
    expect((await post('{"cards":1}', { Origin: 'https://other.example' })).status).toBe(403);
    expect((await post('{"cards":1}', { Origin: 'null' })).status).toBe(403);
    // older browsers that send no Sec-Fetch-Site
    expect((await post('{"cards":1}', { Origin: ORIGIN })).status).toBe(200);
  });

  test('a body over 2 KB is turned away, declared or not', async () => {
    const { post } = setup();
    expect((await post(`{"cards":1,"x":"${'a'.repeat(3000)}"}`)).status).toBe(413);
    const unsized = new Request(ORIGIN, {
      method: 'POST',
      body: new Blob(['a'.repeat(3000)]).stream(),
      duplex: 'half',
    } as RequestInit);
    await expect(readBody(unsized)).rejects.toMatchObject({ status: 413 });
  });

  test('methods, unknown paths, and what every reply carries', async () => {
    const { call } = setup();
    const wrong = await call('/api/trial/tally');
    expect([wrong.status, wrong.headers.get('Allow')]).toEqual([405, 'POST']);
    expect((await call('/api/trial/counts', { method: 'DELETE' })).status).toBe(405);
    for (const path of ['/api', '/api/nothing/counts', '/api/trial', '/api/trial/other', '/elsewhere']) {
      expect((await call(path)).status).toBe(404);
    }
    for (const reply of [wrong, await call('/api/trial/counts')]) {
      expect(reply.headers.get('Cache-Control')).toBe('no-store');
      expect(reply.headers.get('Set-Cookie')).toBeNull();
      expect(reply.body.now).toBeGreaterThan(1_700_000_000_000);
    }
  });

  test('a broken store is a plain 500', async () => {
    const broken = createRouter([trial], () => ({
      add: async () => Promise.reject(new Error('full')),
      read: async () => Promise.reject(new Error('full')),
    }));
    const reply = await broken(new Request(`${ORIGIN}/api/trial/counts`), {} as Env);
    expect(reply.status).toBe(500);
    expect(await reply.json()).toMatchObject({ error: 'server' });
  });
});
