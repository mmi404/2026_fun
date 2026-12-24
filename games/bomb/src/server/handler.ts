/**
 * SERVER ONLY. The public API, all POST, all from our own pages:
 *   /api/bomb/new    {player}                       makes a bomb and lights it
 *   /api/bomb/light  {bomb, turn, player}
 *   /api/bomb/answer {bomb, turn, player, choice}
 *   /api/bomb/again  {bomb, turn, player}           where things stand, for someone returning
 * No names and no free text are accepted anywhere: every field has a fixed shape.
 */
import { ApiError, allow, readBody, sameOrigin } from '../../../../server/http';
import { isPlayer, token } from '../rules/engine';
import type { Brake } from './brake';
import { secureRandom, type Action, type Input } from './object';

export interface Namespace<Id = unknown> {
  idFromName(name: string): Id;
  get(id: Id): { fetch(url: string, init: { method: string; body: string }): Promise<Response> };
}

const ID = /^[a-z2-9]{20}$/;
const SHAPES: Record<keyof Input, (v: unknown) => boolean> = {
  bomb: (v) => typeof v === 'string' && ID.test(v),
  turn: (v) => typeof v === 'string' && ID.test(v),
  player: isPlayer,
  choice: (v) => typeof v === 'string' && /^[0-9]$/.test(v),
};
const FIELDS: Record<Action, readonly (keyof Input)[]> = {
  new: ['player'],
  light: ['bomb', 'turn', 'player'],
  answer: ['bomb', 'turn', 'player', 'choice'],
  again: ['bomb', 'turn', 'player'],
};

const isAction = (path: string): path is Action => Object.hasOwn(FIELDS, path);

/** Exactly the listed fields, each of the right shape; or nothing. */
export function parse(body: string, action: Action): Partial<Input> | undefined {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return undefined;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return undefined;
  const fields = FIELDS[action];
  const record = data as Record<string, unknown>;
  if (Object.keys(record).length !== fields.length) return undefined;
  if (!fields.every((f) => Object.hasOwn(record, f) && SHAPES[f](record[f]))) return undefined;
  return record as Partial<Input>;
}

/** Refusals are thrown; the series' router (server/router.ts) turns them into replies. */
export async function handle(request: Request, path: string, bombs: Namespace, brake: Brake): Promise<Response> {
  if (!isAction(path)) throw new ApiError(404, 'not-found');
  allow(request, 'POST');
  sameOrigin(request);
  const input = parse(await readBody(request), path);
  if (!input) throw new ApiError(400, 'bad-body');
  if (path === 'new' && !brake(input.player!)) throw new ApiError(429, 'slow-down', { 'Retry-After': '60' });
  const id = path === 'new' ? token(secureRandom) : input.bomb!;
  const stub = bombs.get(bombs.idFromName(id));
  return stub.fetch(`https://bomb/${path}`, { method: 'POST', body: JSON.stringify({ ...input, bomb: id }) });
}
