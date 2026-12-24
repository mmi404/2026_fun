import { describe, expect, test } from 'vitest';
import { askAt, fetchSky, type Net, RETRY_MS, sendOrder } from './net';
import { createHandler } from './server/handler';
import { memoryStorage } from './server/memory';
import { MESSAGES, midnightOf, SHELLS } from './server/rules';
import { createStore } from './server/store';
import { seededRandom } from '../../../shared/random';

const ZONE = 360;
const at = midnightOf(ZONE);

/** The page's requests, answered by the real handler. */
function wired(clock: { now: number }, fail: () => boolean = () => false, limits = { minute: Infinity, day: Infinity }) {
  const handle = createHandler(createStore(memoryStorage(), () => clock.now, limits), () => clock.now);
  const calls: string[] = [];
  const waits: number[] = [];
  const rand = seededRandom(5);
  const net: Net = {
    random: rand,
    sleep: async (ms) => void waits.push(ms),
    fetch: async (url, init) => {
      calls.push(url);
      if (fail()) throw new TypeError('offline');
      const headers = { ...(init?.headers as Record<string, string>), 'Sec-Fetch-Site': 'same-origin' };
      return handle(new Request(`https://site.example${url}`, { ...init, headers }));
    },
  };
  return { net, calls, waits };
}
const wish = (i: number) => ({
  shell: SHELLS[i % 8]!,
  message: MESSAGES[i % 12]!,
  zone: ZONE,
  player: i.toString(16).padStart(32, '0'),
});

describe('the page and the server', () => {
  test('a midnight rush of 10,000: two calls each, spread across the two minutes', async () => {
    const clock = { now: at - 3_600_000 };
    const { net, calls } = wired(clock);
    const rand = seededRandom(2027);
    const numbers = new Set<number>();
    for (let i = 1; i <= 10_000; i++) {
      const reply = await sendOrder(wish(i), net);
      if (reply && typeof reply === 'object') numbers.add(reply.number);
    }
    expect(numbers.size).toBe(10_000);
    // everyone is waiting with the page open as the window starts
    const times = Array.from({ length: 10_000 }, () => askAt(at - 120_000, at, rand)).sort((a, b) => a - b);
    for (const time of times) {
      clock.now = time;
      expect((await fetchSky(ZONE, net))?.total).toBe(10_000);
    }
    expect(calls).toHaveLength(20_000);
    const perSecond = new Map<number, number>();
    for (const time of times) perSecond.set(Math.floor((at - time) / 1000), (perSecond.get(Math.floor((at - time) / 1000)) ?? 0) + 1);
    const peak = Math.max(...perSecond.values());
    console.log(`rush: ${calls.length} requests for 10,000 players; sky peak ${peak}/s over ${perSecond.size} s`);
    expect(peak).toBeLessThan(150);
    expect(times[0]).toBeGreaterThanOrEqual(at - 120_000);
    expect(times.at(-1)).toBeLessThanOrEqual(at - 10_000);
  }, 30_000);

  test('someone arriving late in the window asks in what is left of it', () => {
    for (const late of [at - 30_000, at - 5_000]) {
      for (const r of [0, 0.999]) {
        const time = askAt(late, at, () => r);
        expect(time).toBeGreaterThanOrEqual(late);
        expect(time).toBeLessThanOrEqual(Math.max(late, at - 10_000));
      }
    }
  });

  test('a server that is away is tried twice, with a random wait, and then left alone', async () => {
    const { net, calls, waits } = wired({ now: at - 3_600_000 }, () => true);
    expect(await sendOrder(wish(1), net)).toBeNull();
    expect(await fetchSky(ZONE, net)).toBeNull();
    expect(calls).toHaveLength(4);
    expect(waits.every((ms) => ms >= 500 && ms <= RETRY_MS)).toBe(true);
  });

  test('one failure is mended by the second try', async () => {
    let n = 0;
    const { net, calls } = wired({ now: at - 3_600_000 }, () => ++n === 1);
    expect(await sendOrder(wish(1), net)).toMatchObject({ number: 1 });
    expect(calls).toHaveLength(2);
  });

  test('a full desk is not asked twice', async () => {
    const full = wired({ now: at - 3_600_000 }, () => false, { minute: 0, day: 0 });
    expect(await sendOrder(wish(1), full.net)).toBe('busy');
    expect(full.calls).toHaveLength(1);
  });

  test('a refusal and a closed book are not tried again', async () => {
    const closed = wired({ now: midnightOf(-660) });
    expect(await sendOrder(wish(1), closed.net)).toBe('closed');
    const refused = wired({ now: at - 3_600_000 });
    expect(await sendOrder({ ...wish(1), player: 'x' }, refused.net)).toBeNull();
    expect([closed.calls.length, refused.calls.length]).toEqual([1, 1]);
  });
});
