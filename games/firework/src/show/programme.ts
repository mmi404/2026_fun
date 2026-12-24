/**
 * The order of the night, as a list of cues. Pure and the same every time: a quiet opening, the
 * viewer's own shell alone, a build and a finale, about ninety seconds in all. A sparse sky goes up
 * one by one and then, once, all together. Never more than three openings in any second.
 */
import { seededRandom } from '../../../../shared/random';
import { LIFE } from '../timeline';

export interface Item {
  /** Null for a shell with no order number. */
  number: number | null;
  shell: number;
  message: number;
  own: boolean;
}

export type Size = 'small' | 'middle' | 'large' | 'own';

export interface Cue {
  /** Seconds from the start at which it leaves the mortar. */
  at: number;
  item: Item;
  /** Burst point as shares of the room the shell has: 0 is the left or top, 1 the right or bottom. */
  x: number;
  y: number;
  size: Size;
  /** Whether its number and message are read out in the caption. */
  named: boolean;
}

/** Up to this many, each shell has the sky to itself. */
export const SPARSE = 8;

/** When the last shell of a programme has faded. */
export const length = (cues: Cue[]): number => Math.max(0, ...cues.map((c) => c.at)) + LIFE;

export function programme(items: readonly Item[], seed = 1): Cue[] {
  const rand = seededRandom(seed);
  const own = items.find((i) => i.own);
  const others = items.filter((i) => !i.own);
  const placed: Cue[] = [];
  /** Of a few spots, the one furthest from the shells still hanging, so they do not heap up. */
  const place = (at: number, item: Item, size: Size, named: boolean): Cue => {
    const near = placed.filter((c) => at - c.at < LIFE);
    let best = { x: 0.5, y: 0.5, room: -1 };
    for (let i = 0; i < 12; i++) {
      const x = rand();
      const y = rand();
      const room = Math.min(2, ...near.map((c) => Math.hypot(x - c.x, (y - c.y) * 1.4)));
      if (room > best.room) best = { x, y, room };
    }
    const cue = { at, item, size, named, x: best.x, y: best.y };
    placed.push(cue);
    return cue;
  };
  const centre = (at: number, item: Item, size: Size): Cue => ({ at, item, size, named: true, x: 0.5, y: 0.42 });

  if (items.length <= SPARSE) {
    // the others first, then yours alone
    const cues = others.map((item, i) => place(1 + i * 5, item, 'large', true));
    if (own) cues.push(centre(others.length ? 2 + others.length * 5 : 1, own, 'own'));
    else if (cues.length === 1) Object.assign(cues[0]!, { x: 0.5, y: 0.42 });
    if (items.length === 1) return cues;
    // then all together: the same shells again, set about the sky
    const together = length(cues) - 1.5;
    const all = own ? [own, ...others] : others;
    const spots = [[0.5, 0.36], [0, 0.72], [1, 0.72], [0.02, 0.06], [0.98, 0.06], [0.5, 1], [0, 0.4], [1, 0.4]];
    all.forEach((item, i) => {
      const [x, y] = all.length === 2 ? [[0.1, 0.2], [0.9, 0.7]][i]! : spots[i]!;
      cues.push({ at: together + i * 0.45, item, x: x!, y: y!, size: item.own ? 'large' : all.length > 3 ? 'small' : 'middle', named: false });
    });
    return cues;
  }

  const cues: Cue[] = [];
  let next = 0;
  /** `share` of the sky's shells, spread over a span of seconds, closer together by the end. */
  const act = (count: number, from: number, to: number, ease: number, size: (i: number) => Size, named: boolean) => {
    for (let i = 0; i < count && next < others.length; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      cues.push(place(from + (to - from) * (1 - (1 - t) ** ease), others[next++]!, size(i), named));
    }
  };
  const opening = Math.min(4, others.length);
  act(opening, 1, 15, 1, () => 'large', true);
  // yours goes up into a quiet sky, and has it to itself
  if (own) cues.push(centre(22, own, 'own'));
  const rest = others.length - opening;
  const build = Math.round(rest * 0.45);
  act(build, 29, 62, 1.25, (i) => (i % 4 === 3 ? 'large' : 'middle'), true);
  const finale = rest - build;
  // 0.4 s apart at the closest, so no second holds more than three openings
  const span = Math.min(17, Math.max(6, finale * 0.75));
  act(finale, 66, 66 + span, 1, (i) => (['small', 'middle', 'small', 'large', 'middle'] as const)[i % 5]!, false);
  return cues;
}
