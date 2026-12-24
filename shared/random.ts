/** Seeded random and a stable text hash shared by every page. Changing either breaks old links. */

/** NFC, trimmed, whitespace collapsed, lowercased. */
export function normaliseText(text: string): string {
  return text.toLowerCase().normalize('NFC').trim().replace(/\s+/g, ' ');
}

/** 32-bit FNV-1a of the normalised text. */
export function stableHash(text: string): number {
  let hash = 0x811c9dc5;
  for (const char of normaliseText(text)) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32: returns numbers in [0, 1). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
