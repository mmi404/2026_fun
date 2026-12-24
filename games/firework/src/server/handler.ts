/**
 *   POST /api/firework/order      {shell, message, zone, player}   listed ids only, never free text
 *   GET  /api/firework/sky/<zone>
 * The checks and error replies are the shared ones of server/http.ts.
 */
import { allow, ApiError, json, readBody, sameOrigin } from '../../../../server/http';
import { isZone, MESSAGES, midnightOf, SHELLS, type MessageId, type ShellId } from './rules';
import type { Store, Wish } from './store';

export const MAX_BODY = 512;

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

/** Exactly four fields, each from a list; the token only by its shape. */
export function parseWish(body: string): Wish {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(body) as Record<string, unknown>;
  } catch {
    throw new ApiError(400, 'bad-json');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new ApiError(400, 'bad-body');
  const keys = Object.keys(data);
  if (keys.length !== 4 || !['shell', 'message', 'zone', 'player'].every((k) => keys.includes(k)))
    throw new ApiError(400, 'bad-body');
  const { shell, message, zone, player } = data;
  if (!SHELLS.includes(shell as ShellId)) throw new ApiError(400, 'bad-shell');
  if (!MESSAGES.includes(message as MessageId)) throw new ApiError(400, 'bad-message');
  if (!isZone(zone)) throw new ApiError(400, 'bad-zone');
  if (typeof player !== 'string' || !/^[0-9a-f]{32}$/.test(player)) throw new ApiError(400, 'bad-player');
  return { shell: shell as ShellId, message: message as MessageId, zone, player };
}

export function createHandler(store: Store, clock: () => number = Date.now) {
  return async (request: Request): Promise<Response> => {
    try {
      const path = new URL(request.url).pathname.replace(/^\/api\/firework\//, '');
      if (path === 'order') {
        allow(request, 'POST');
        sameOrigin(request);
        const ordered = store.order(parseWish(await readBody(request, MAX_BODY)));
        if (ordered === 'closed') throw new ApiError(410, 'closed');
        if (ordered === 'busy') throw new ApiError(429, 'busy', { 'Retry-After': '60' });
        return reply({ ...ordered, at: midnightOf(ordered.zone), now: clock() });
      }
      const zone = /^sky\/(-?\d{1,3})$/.exec(path)?.[1];
      if (zone !== undefined && isZone(Number(zone))) {
        allow(request, 'GET');
        const sky = store.sky(Number(zone));
        // a frozen list never changes, so it carries no clock and may be kept for a day
        return sky.frozen ? reply(sky, 200, 'public, max-age=86400') : reply({ ...sky, now: clock() });
      }
      throw new ApiError(404, 'not-found');
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.code }, error.status, error.headers);
      console.error('firework api failed', error instanceof Error ? error.name : typeof error);
      return reply({ error: 'server' }, 500);
    }
  };
}
