import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createRouter } from '../../../server/router';
import { bombApi } from '../server';
import { createBrake, PER_MINUTE } from './server/brake';
import { fakeBombs } from './server/fake';
import { TAUNTS, strings } from './strings';

const root = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(resolve(root, path));

/** words a person could meet cold, in a chat or on a picture that was sent on */
const GAME = /\bgame\b|গেম/i;

describe('everything that leaves the page says it is a game', () => {
  const social = JSON.parse(read('social.json').toString()) as Record<string, string>;
  it('messages, picture words, page title and preview', () => {
    for (const lang of ['en', 'bn'] as const) {
      const s = strings[lang];
      for (const text of [...TAUNTS[lang], s.picBoomText, s.picSafeText, s.cardGame, s.cardFoot, s.pageTitle]) {
        expect(text).toMatch(GAME);
      }
    }
    for (const text of [social.title!, social.alt!]) expect(text).toMatch(GAME);
    expect(social.title).toContain('গেম');
    expect(social.description).toMatch(/\bgame\b/);
    expect(social.description).toContain('গেম');
  });
});

it('the preview picture is 1200x630 and under 200 KB; the cracker on the table stays small', () => {
  const jpeg = read('launch/og-bomb.jpg');
  let at = 2;
  while (![0xc0, 0xc1, 0xc2].includes(jpeg[at + 1]!)) at += 2 + jpeg.readUInt16BE(at + 2);
  expect([jpeg.readUInt16BE(at + 7), jpeg.readUInt16BE(at + 5)]).toEqual([1200, 630]);
  expect(jpeg.length).toBeLessThan(200 * 1024);
  expect(statSync(resolve(root, 'thing/cracker.webp')).size).toBeLessThan(50 * 1024);
});

describe('the brake on new bombs', () => {
  const ANA = 'player-ana-000000';

  it('allows a few a minute for each token, then makes it wait', () => {
    let now = 0;
    const brake = createBrake(() => now);
    for (let i = 0; i < PER_MINUTE; i++) expect(brake(ANA)).toBe(true);
    expect(brake(ANA)).toBe(false);
    expect(brake('player-bilu-00000')).toBe(true);
    now = 60_000;
    expect(brake(ANA)).toBe(true);
  });

  it('remembers only so many tokens', () => {
    const brake = createBrake(() => 0);
    for (let i = 0; i < PER_MINUTE; i++) brake(ANA);
    for (let i = 0; i < 2000; i++) brake(`player-${String(i).padStart(10, '0')}`);
    expect(brake(ANA)).toBe(true);
  });

  it('refuses at the API before anything is stored, and each bomb is tiny', async () => {
    const bombs = fakeBombs();
    const make = () =>
      bombs.handle(
        new Request('https://x.test/api/bomb/new', { method: 'POST', headers: { 'Sec-Fetch-Site': 'same-origin' }, body: JSON.stringify({ player: ANA }) }),
      );
    for (let i = 0; i < PER_MINUTE; i++) expect((await make()).status).toBe(200);
    const refused = await make();
    expect(refused.status).toBe(429);
    expect(refused.headers.get('Retry-After')).toBe('60');
    expect(await refused.json()).toMatchObject({ error: 'slow-down' });
    expect(bombs.stored.size).toBe(PER_MINUTE);
    for (const { data } of bombs.stored.values()) expect(JSON.stringify(data.get('bomb')).length).toBeLessThan(500);
  });
});

describe('the counters', () => {
  const counts: Record<string, number> = {};
  const route = createRouter([bombApi()], () => ({
    add: async (amounts) => {
      for (const [name, n] of Object.entries(amounts)) counts[name] = (counts[name] ?? 0) + n;
    },
    read: async () => counts,
  }));
  const call = (path: string, init: RequestInit = {}) => route(new Request(`https://x.test/api/bomb/${path}`, init), {} as Env);
  const post = (body: unknown) => call('tally', { method: 'POST', headers: { 'Sec-Fetch-Site': 'same-origin' }, body: JSON.stringify(body) });

  it('takes the four numbers and nothing else, from our own page only', async () => {
    expect((await post({ lit: 1, passes: 2, booms: 1, cards: 1 })).status).toBe(200);
    for (const bad of [{ name: 'Ana' }, { lit: 'x' }, { lit: -1 }, {}]) expect((await post(bad)).status).toBe(400);
    expect((await call('tally', { method: 'POST', body: '{"lit":1}' })).status).toBe(403);
    expect(await (await call('counts')).json()).toMatchObject({ counts: { lit: 1, passes: 2, booms: 1, cards: 1 } });
  });
});
