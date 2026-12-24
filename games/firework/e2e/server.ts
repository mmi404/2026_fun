/** An in-memory order book behind the page's requests, made from the same handler the Worker runs. */
import type { Page } from '@playwright/test';
import { createHandler } from '../src/server/handler';
import { memoryStorage } from '../src/server/memory';
import { MESSAGES, SHELLS } from '../src/server/rules';
import { createStore, type Limits } from '../src/server/store';

export async function serve(page: Page, start: string, limits?: Limits) {
  const began = Date.now();
  let base = Date.parse(start);
  const clock = () => base + (Date.now() - began);
  const store = createStore(memoryStorage(), clock, limits);
  const handle = createHandler(store, clock);
  const calls: string[] = [];
  await page.route('**/api/firework/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    calls.push(`${request.method()} ${url.pathname.slice('/api/firework/'.length)}`);
    const reply = await handle(
      new Request(url, { method: request.method(), headers: await request.allHeaders(), body: request.postData() }),
    );
    await route.fulfill({ status: reply.status, headers: Object.fromEntries(reply.headers), body: await reply.text() });
  });
  return {
    calls,
    /** Puts other players' orders in the book. */
    fill(n: number, zone = 360) {
      for (let i = 0; i < n; i++)
        store.order({
          shell: SHELLS[(i * 3 + 1) % 8]!,
          message: MESSAGES[(i * 5 + 2) % 12]!,
          zone,
          player: `${zone + 1000}`.padStart(8, '0') + i.toString(16).padStart(24, '0'),
        });
    },
    setTime(time: string) {
      base = Date.parse(time) - (Date.now() - began);
    },
  };
}
