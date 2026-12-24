/**
 * SERVER ONLY. The public API, all POST, all from our own pages:
 *   /api/bomb/new    {player}                       makes a bomb and lights it
 *   /api/bomb/light  {bomb, turn, player}
 *   /api/bomb/answer {bomb, turn, player, choice}
 *   /api/bomb/again  {bomb, turn, player}           where things stand, for someone returning
 * No names and no free text are accepted anywhere: every field has a fixed shape.
 */
import { isPlayer, token } from '../rules/engine';
import { readBody, reply, sameOrigin } from './http';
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

export async function handle(request: Request, path: string, bombs: Namespace): Promise<Response> {
  if (!isAction(path)) return reply({ error: 'not-found' }, 404);
  if (request.method !== 'POST') return reply({ error: 'method' }, 405, { Allow: 'POST' });
  if (!sameOrigin(request)) return reply({ error: 'origin' }, 403);
  const body = await readBody(request);
  if (body === undefined) return reply({ error: 'too-large' }, 413);
  const input = parse(body, path);
  if (!input) return reply({ error: 'bad-body' }, 400);
  const id = path === 'new' ? token(secureRandom) : input.bomb!;
  const stub = bombs.get(bombs.idFromName(id));
  return stub.fetch(`https://bomb/${path}`, { method: 'POST', body: JSON.stringify({ ...input, bomb: id }) });
}
