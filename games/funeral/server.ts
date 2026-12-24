/**
 * The funeral's API. It never learns a resolution: a card is the hash of its link, and a visitor can
 * send only ids from fixed lists (src/flowers/list.ts).
 *   GET  /api/funeral/flowers/<key>   {total, flowers}
 *   POST /api/funeral/flowers/<key>   {flower, words, device}   one per device per card
 *   POST /api/funeral/tally           anonymous numbers, once per visit
 *   GET  /api/funeral/counts          the totals
 */
import { ApiError, allow, json, readBody, sameOrigin } from '../../server/http';
import type { GameApi } from '../../server/router';
import { addToTally, readTally, type TallyRules } from '../../server/tally';
import { COUNTERS } from './src/counters';
import { isLaid, type Laid } from './src/flowers/list';
import type { Sent, Wreath } from './wreath';

const rules: TallyRules = { names: COUNTERS, max: 10 };

export interface WreathStub {
  read(): Promise<Wreath>;
  leave(laid: Laid, device: string): Promise<Wreath & { mine: Sent }>;
}
interface Wreaths {
  idFromName(name: string): unknown;
  get(id: never): unknown;
}

const KEY = /^flowers\/([A-Za-z0-9_-]{22})$/;
const DEVICE = /^[A-Za-z0-9_-]{16,32}$/;

/** Exactly the three fields, each from its list. */
function parse(body: string): { laid: Laid; device: string } {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    throw new ApiError(400, 'bad-json');
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new ApiError(400, 'bad-body');
  if (Object.keys(data).sort().join() !== 'device,flower,words') throw new ApiError(400, 'bad-body');
  const { flower, words, device } = data as Record<string, unknown>;
  if (!isLaid(data)) throw new ApiError(400, 'unknown-id');
  if (typeof device !== 'string' || !DEVICE.test(device)) throw new ApiError(400, 'bad-device');
  return { laid: { flower, words } as Laid, device };
}

export const api: GameApi = {
  game: 'funeral',
  async handle(request, { env, path, tally }) {
    if (path === 'tally') return addToTally(request, tally(), rules);
    if (path === 'counts') return readTally(request, tally(), rules);
    const key = KEY.exec(path)?.[1];
    if (!key) throw new ApiError(404, 'not-found');
    allow(request, 'GET', 'POST');
    let sending: ReturnType<typeof parse> | undefined;
    if (request.method === 'POST') {
      sameOrigin(request);
      sending = parse(await readBody(request));
    }
    const wreaths = (env as { WREATH?: Wreaths }).WREATH;
    if (!wreaths) throw new ApiError(503, 'unavailable');
    const wreath = wreaths.get(wreaths.idFromName(key) as never) as WreathStub;
    return json(sending ? await wreath.leave(sending.laid, sending.device) : await wreath.read());
  },
};
