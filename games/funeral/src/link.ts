/**
 * A funeral packed into the address after "#f=", so it never reaches a server.
 *
 *   payload = base64url( version, lang, confirmed, category, number, len16, text, salt, checksum (24 bits) ) + "z"
 *
 * Version 2 carries six random bytes of salt, so the address of a card's wreath (a hash of this
 * link) cannot be worked out from the words. Version 1, without it, is still read.
 *
 * Approach copied from Trial: one byte per character for ASCII and the Bangla block; the closing "z"
 * keeps chat apps from dropping a final "-" or "_". Everything read back is hostile, and the reader
 * of this module must still screen the text: a link proves nothing about who made it.
 */
import type { Lang } from '../../../shared/i18n';
import { fateIds, MAX_NAME } from './fate';

export const PREFIX = '#f=';
const PLAIN = 1;
const SALTED = 2;
const SALT_BYTES = 6;
const MAX_PAYLOAD = 600;

/** Order is part of the link format: append only. */
export const CATEGORIES = ['gym', 'sleep', 'study', 'money', 'phone', 'food', 'reading', 'learning', 'love', 'work', 'general'] as const;

export interface Funeral {
  lang: Lang;
  /** the name on the card */
  text: string;
  /** set id, for example "gym-2" */
  id: string;
  /** the sender said it was an ordinary resolution, or was never asked because it plainly was */
  confirmed: boolean;
  /** eight base64url characters */
  salt?: string;
}

/** Without controls, bidi overrides and other invisible characters, within the length of a name. */
const clean = (text: string): string =>
  [...text.replace(/\s+/g, ' ').replace(/(?![\u200c\u200d])[\p{Cc}\p{Cf}\p{Cs}]/gu, '').replace(/(\p{M}{4})\p{M}+/gu, '$1').trim()]
    .slice(0, MAX_NAME)
    .join('');

// bytes below 32 stand for the few other characters Bangla typing produces, or announce a longer one
const SPECIAL = ['\u0964', '\u200c', '\u200d', '\u2019', '\u201c', '\u201d', '\u2026'];
const TWO = 8;
const THREE = 9;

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

const fromBase64 = (text: string) => [...atob(text.replace(/-/g, '+').replace(/_/g, '/'))].map((c) => c.charCodeAt(0));
const toBase64 = (bytes: number[]) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export function encode(funeral: Funeral): string {
  const [category = '', number = ''] = funeral.id.split('-');
  const text = pack(clean(funeral.text));
  const body = [
    funeral.salt ? SALTED : PLAIN,
    funeral.lang === 'bn' ? 1 : 0,
    funeral.confirmed ? 1 : 0,
    CATEGORIES.indexOf(category as (typeof CATEGORIES)[number]),
    Number(number),
    text.length >> 8,
    text.length & 255,
    ...text,
    ...(funeral.salt ? fromBase64(funeral.salt) : []),
  ];
  return `${PREFIX}${toBase64([...body, ...checksum(body)])}z`;
}

/** The funeral in a fragment, or null for anything damaged, altered or unknown. Never throws. */
export function decode(fragment: string): Funeral | null {
  try {
    if (!fragment.startsWith(PREFIX) || !fragment.endsWith('z')) return null;
    const payload = fragment.slice(PREFIX.length, -1);
    if (payload.length > MAX_PAYLOAD || !/^[A-Za-z0-9_-]+$/.test(payload)) return null;
    const bytes = fromBase64(payload);
    if (toBase64(bytes) !== payload) return null;
    const body = bytes.slice(0, -3);
    if (body.length < 8 || checksum(body).join() !== bytes.slice(-3).join()) return null;
    const [version, lang, confirmed, category, number, high, low] = body as [number, number, number, number, number, number, number];
    const id = `${CATEGORIES[category]}-${number}`;
    if ((version !== PLAIN && version !== SALTED) || lang > 1 || confirmed > 1 || !fateIds.includes(id)) return null;
    const rest = body.slice(7);
    const length = high * 256 + low;
    if (rest.length !== length + (version === SALTED ? SALT_BYTES : 0)) return null;
    const packed = rest.slice(0, length);
    const read = unpack(packed);
    if (read === null || [...read].length > MAX_NAME || !clean(read)) return null;
    const funeral: Funeral = { lang: lang ? 'bn' : 'en', text: clean(read), id, confirmed: confirmed === 1 };
    if (version === SALTED) funeral.salt = toBase64(rest.slice(length));
    return funeral;
  } catch {
    return null;
  }
}
