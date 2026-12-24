/** What this phone remembers: its random player token, and what it did with each link. It lets a
    refresh come back to the right screen, and stops a chat preview or an opened link from asking the
    server anything. No names, no text. */
import { isPlayer, token } from './rules/engine';
import type { Summary } from './rules/report';

const PLAYER_KEY = 'fun2026.bomb.player';
const TURNS_KEY = 'fun2026.bomb.turns';
const KEEP = 40;

export type Memory =
  | { s: 'lit' }
  | { s: 'passed'; next: string; hand?: number; took?: number }
  /** a link this phone made for somebody else */
  | { s: 'own' }
  | { s: 'boom'; hands: number; cause: Summary['cause']; mine: boolean; flipped?: boolean; ms?: number };

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* not remembered */
  }
};

let player = '';
const random = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;

export function playerToken(): string {
  if (!player) {
    const stored = read(PLAYER_KEY);
    player = isPlayer(stored) ? stored : token(random, 32);
    write(PLAYER_KEY, player);
  }
  return player;
}

function turns(): [string, Memory][] {
  try {
    const list = JSON.parse(read(TURNS_KEY) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

const here = new Map<string, Memory>();
export const recall = (turn: string): Memory | undefined => here.get(turn) ?? turns().find(([t]) => t === turn)?.[1];

export function remember(turn: string, memory: Memory | undefined): void {
  if (memory) here.set(turn, memory);
  else here.delete(turn);
  const list = turns().filter(([t]) => t !== turn);
  if (memory) list.push([turn, memory]);
  write(TURNS_KEY, JSON.stringify(list.slice(-KEEP)));
}
