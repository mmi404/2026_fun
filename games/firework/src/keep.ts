/** What the phone remembers: its random token, its order, and the frozen skies it has seen. */
import { type FrozenSky, isZone, MESSAGES, type MessageId, SHELLS, type ShellId } from './server/rules';

export interface Kept {
  shell: ShellId;
  message: MessageId;
  zone: number;
  /** Null when the order book could not be reached: it opens in the player's own sky. */
  number: number | null;
}

const PLAYER = 'fun2026.firework.player';
const ORDER = 'fun2026.firework.order';
const SKY = 'fun2026.firework.sky.';

/** Storage can throw; then this visit alone remembers. */
const held = new Map<string, string>();
/** A rehearsal neither reads nor writes what the phone really holds. */
let sandbox = false;
export const rehearse = (): void => void (sandbox = true);
function read(key: string): string | null {
  if (sandbox) return held.get(key) ?? null;
  try {
    return localStorage.getItem(key) ?? held.get(key) ?? null;
  } catch {
    return held.get(key) ?? null;
  }
}
function write(key: string, value: string): void {
  held.set(key, value);
  if (sandbox) return;
  try {
    localStorage.setItem(key, value);
  } catch {
    /* not remembered */
  }
}
function parse<T>(raw: string | null): T | null {
  try {
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function playerToken(): string {
  let token = read(PLAYER);
  if (!token || !/^[0-9a-f]{32}$/.test(token)) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
    write(PLAYER, token);
  }
  return token;
}

/** Anything that is not a whole order is as good as none. */
export function keptOrder(): Kept | null {
  const order = parse<Kept>(read(ORDER));
  return order && SHELLS.includes(order.shell) && MESSAGES.includes(order.message) && isZone(order.zone) ? order : null;
}
export const keepOrder = (order: Kept): void => write(ORDER, JSON.stringify(order));
export const keptSky = (zone: number): FrozenSky | null => parse<FrozenSky>(read(SKY + zone));
export const keepSky = (sky: FrozenSky): void => write(SKY + sky.zone, JSON.stringify(sky));
