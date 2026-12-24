/**
 *   POST /api/firework/order      {shell, message, zone, player}   listed ids only, never free text
 *   GET  /api/firework/sky/<zone>
 * The checks of server/http.ts, repeated here so this folder stands alone.
 */
import { isZone, MESSAGES, midnightOf, SHELLS, type MessageId, type ShellId } from './rules';
import type { Store, Wish } from './store';

export const MAX_BODY = 512;

class Refusal extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

export function reply(data: object, status = 200, cache = 'no-store'): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

function sameOrigin(request: Request): void {
  const site = request.headers.get('Sec-Fetch-Site');
  const ok = site ? site === 'same-origin' : request.headers.get('Origin') === new URL(request.url).origin;
  if (!ok) throw new Refusal(403, 'origin');
}

async function readBody(request: Request): Promise<string> {
  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) throw new Refusal(413, 'too-large');
  const text = await request.text();
  if (text.length > MAX_BODY) throw new Refusal(413, 'too-large');
  return text;
}

/** Exactly four fields, each from a list; the token only by its shape. */
export function parseWish(body: string): Wish {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(body) as Record<string, unknown>;
  } catch {
    throw new Refusal(400, 'bad-json');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Refusal(400, 'bad-body');
  const keys = Object.keys(data);
  if (keys.length !== 4 || !['shell', 'message', 'zone', 'player'].every((k) => keys.includes(k)))
    throw new Refusal(400, 'bad-body');
  const { shell, message, zone, player } = data;
  if (!SHELLS.includes(shell as ShellId)) throw new Refusal(400, 'bad-shell');
  if (!MESSAGES.includes(message as MessageId)) throw new Refusal(400, 'bad-message');
  if (!isZone(zone)) throw new Refusal(400, 'bad-zone');
  if (typeof player !== 'string' || !/^[0-9a-f]{32}$/.test(player)) throw new Refusal(400, 'bad-player');
  return { shell: shell as ShellId, message: message as MessageId, zone, player };
}

export function createHandler(store: Store, clock: () => number = Date.now) {
  return async (request: Request): Promise<Response> => {
    try {
      const path = new URL(request.url).pathname.replace(/^\/api\/firework\//, '');
      if (path === 'order') {
        if (request.method !== 'POST') throw new Refusal(405, 'method');
        sameOrigin(request);
        const ordered = store.order(parseWish(await readBody(request)));
        if (!ordered) throw new Refusal(410, 'closed');
        return reply({ ...ordered, at: midnightOf(ordered.zone), now: clock() });
      }
      const zone = /^sky\/(-?\d{1,3})$/.exec(path)?.[1];
      if (zone !== undefined && isZone(Number(zone))) {
        if (request.method !== 'GET') throw new Refusal(405, 'method');
        const sky = store.sky(Number(zone));
        // a frozen list never changes, so it carries no clock and may be kept for a day
        return sky.frozen ? reply(sky, 200, 'public, max-age=86400') : reply({ ...sky, now: clock() });
      }
      throw new Refusal(404, 'not-found');
    } catch (error) {
      if (error instanceof Refusal) return reply({ error: error.code }, error.status);
      console.error('firework api failed', error instanceof Error ? error.name : typeof error);
      return reply({ error: 'server' }, 500);
    }
  };
}
