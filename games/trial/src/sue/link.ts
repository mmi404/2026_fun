/**
 * The whole case, packed into the address after "#s=", so it never reaches a server.
 *
 *   payload = base64url( version, lang, depth, category, number,
 *                        len friend, friend, len from, from, len16 charge, charge,
 *                        checksum (24 bits) ) + "z"
 *
 * Text is one byte per character for ASCII and the Bangla block (see pack). The closing "z" keeps
 * chat apps from dropping a final "-" or "_" from the link. Everything read back is hostile.
 */
import type { Lang } from '../../../../shared/i18n';

export const PREFIX = '#s=';
export const VERSION = 1;
export const MAX_NAME = 20;
export const MAX_CHARGE = 140;
const MAX_PAYLOAD = 800;

/** Order is part of the link format: append only. */
export const CATEGORIES = [
  'gym', 'study', 'food', 'sleep', 'phone', 'love', 'resolutions', 'money', 'friends', 'work', 'other',
] as const;

export interface Summons {
  lang: Lang;
  /** who is being sued */
  friend: string;
  /** who is suing; may be empty */
  from: string;
  charge: string;
  /** verdict id, for example "gym-2" */
  id: string;
  /** how many times the case has bounced back */
  depth: number;
}

/**
 * Removes control, bidi and other invisible steering characters and lone surrogates, tames piles of
 * combining marks, collapses space, and cuts to the limit without splitting a character.
 * ZWJ and ZWNJ stay: Bangla and emoji need them.
 */
export function clean(text: string, max: number): string {
  const tidy = text
    .replace(/\s+/g, ' ')
    .replace(/[\p{Cc}\p{Cs}\u00ad\u061c\u180e\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff\ufff9-\ufffb]|[\u{e0000}-\u{e007f}]/gu, '')
    .replace(/(\p{M}{4})\p{M}+/gu, '$1')
    .replace(/ +/g, ' ')
    .trim();
  let out = '';
  for (const char of tidy) {
    if (out.length + char.length > max) break;
    out += char;
  }
  return out.trim();
}

// bytes below 32 stand for the few other characters Bangla typing produces, or announce a longer one
const SPECIAL = ['\u0964', '\u200c', '\u200d', '\u2019', '\u201c', '\u201d'];
const TWO = 7;
const THREE = 8;

function pack(text: string): number[] {
  const out: number[] = [];
  for (const char of text) {
    const code = char.codePointAt(0)!;
    const special = SPECIAL.indexOf(char);
    if (code >= 0x20 && code < 0x7f) out.push(code);
    else if (code >= 0x980 && code <= 0x9ff) out.push(code - 0x900);
    else if (special >= 0) out.push(special + 1);
    else if (code <= 0xffff) out.push(TWO, code >> 8, code & 255);
    else out.push(THREE, code >> 16, (code >> 8) & 255, code & 255);
  }
  return out;
}

function unpack(bytes: number[]): string | null {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i]!;
    if (byte >= 0x80) out += String.fromCharCode(0x900 + byte);
    else if (byte >= 0x20 && byte < 0x7f) out += String.fromCharCode(byte);
    else if (byte >= 1 && byte <= SPECIAL.length) out += SPECIAL[byte - 1];
    else if (byte === TWO || byte === THREE) {
      const size = byte === TWO ? 2 : 3;
      if (i + size >= bytes.length) return null;
      let code = 0;
      for (let n = 0; n < size; n++) code = code * 256 + bytes[++i]!;
      if (code > 0x10ffff) return null;
      out += String.fromCodePoint(code);
    } else return null;
  }
  return out;
}

function checksum(bytes: number[]): number[] {
  let hash = 0x811c9dc5;
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  return [(hash >> 16) & 255, (hash >> 8) & 255, hash & 255];
}

const toBase64 = (bytes: number[]) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** The fragment for a case, "#s=…". Names and charge are cleaned on the way in. */
export function encode(summons: Summons): string {
  const [category = '', number = ''] = summons.id.split('-');
  const friend = pack(clean(summons.friend, MAX_NAME));
  const from = pack(clean(summons.from, MAX_NAME));
  const charge = pack(clean(summons.charge, MAX_CHARGE));
  const body = [
    VERSION,
    summons.lang === 'bn' ? 1 : 0,
    Math.min(255, Math.max(0, summons.depth)),
    CATEGORIES.indexOf(category as (typeof CATEGORIES)[number]),
    Number(number),
    friend.length,
    ...friend,
    from.length,
    ...from,
    charge.length >> 8,
    charge.length & 255,
    ...charge,
  ];
  return `${PREFIX}${toBase64([...body, ...checksum(body)])}z`;
}

/** The case in a fragment, or null for anything damaged, altered or unknown. Never throws. */
export function decode(fragment: string, knownIds: readonly string[]): Summons | null {
  try {
    if (!fragment.startsWith(PREFIX) || !fragment.endsWith('z')) return null;
    const payload = fragment.slice(PREFIX.length, -1);
    if (payload.length > MAX_PAYLOAD || !/^[A-Za-z0-9_-]+$/.test(payload)) return null;
    const bytes = [...atob(payload.replace(/-/g, '+').replace(/_/g, '/'))].map((c) => c.charCodeAt(0));
    if (toBase64(bytes) !== payload) return null;
    const body = bytes.slice(0, -3);
    if (checksum(body).join() !== bytes.slice(-3).join()) return null;

    let at = 0;
    const next = (): number => {
      if (at >= body.length) throw new Error('short');
      return body[at++]!;
    };
    const text = (length: number, max: number): string => {
      if (at + length > body.length) throw new Error('short');
      const read = unpack(body.slice(at, (at += length)));
      if (read === null || read.length > max) throw new Error('bad text');
      return clean(read, max);
    };

    const version = next();
    const lang = next();
    const depth = next();
    const id = `${CATEGORIES[next()]}-${next()}`;
    if (version !== VERSION || lang > 1 || !knownIds.includes(id)) return null;
    const friend = text(next(), MAX_NAME);
    const from = text(next(), MAX_NAME);
    const charge = text(next() * 256 + next(), MAX_CHARGE);
    if (at !== body.length || !friend || !charge) return null;
    return { lang: lang ? 'bn' : 'en', friend, from, charge, id, depth };
  } catch {
    return null;
  }
}
