/** What a run of smashes earns, beside the title: a kite, another, then a crown. */
import { BLUE, INK, LIME, ORANGE, PINK, RED, SKY, YELLOW } from './art/palette';
import type { Layout } from './layout';

export const REWARDS = [3, 5, 10] as const;

const n = (v: number) => v.toFixed(1);

function kite(x: number, y: number, turn: number, a: string, b: string): string {
  return (
    `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})">` +
    `<path d="M0-22L18 0L0 22L-18 0Z" fill="${a}" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M0-22L18 0L0 0ZM0 0L0 22L-18 0Z" fill="${b}"/>` +
    `<path d="M0-22V22M-18 0Q0-12 18 0" fill="none" stroke="${INK}" stroke-width="1.4"/>` +
    `<path d="M0 22q9 8 0 16t2 14" fill="none" stroke="${INK}" stroke-width="1.4"/>` +
    `<path d="M2 32l8-3-2 8zM0 46l-8-2 4 7z" fill="${PINK}" stroke="${INK}" stroke-width="1"/>` +
    `</g>`
  );
}

export function decor(l: Layout, smashes: number): string {
  const { w, title } = l;
  let out = '';
  if (smashes >= REWARDS[0]) out += kite(34, title.y + title.h * 0.5, -24, YELLOW, SKY);
  if (smashes >= REWARDS[1]) out += kite(w - 34, title.y + title.h * 0.5, 22, BLUE, LIME);
  if (smashes >= REWARDS[2]) {
    const x = 0;
    const y = 0;
    out +=
      `<g transform="translate(${w / 2} 21) scale(.6)">` +
      `<path d="M${x - 40} ${y + 8}L${x - 46} ${y - 22}L${x - 22} ${y - 8}L${x} ${y - 28}L${x + 22} ${y - 8}L${x + 46} ${y - 22}L${x + 40} ${y + 8}Z" fill="${YELLOW}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M${x - 38} ${y + 2}H${x + 38}" stroke="${ORANGE}" stroke-width="5"/>` +
      [-46, 0, 46].map((dx) => `<circle cx="${x + dx}" cy="${y - (dx ? 23 : 29)}" r="5" fill="${PINK}" stroke="${INK}" stroke-width="1.6"/>`).join('') +
      [-22, 0, 22].map((dx) => `<path d="M${x + dx} ${y - 4}l5 6-5 6-5-6z" fill="${dx ? BLUE : RED}" stroke="${INK}" stroke-width="1.2"/>`).join('') +
      `</g>`;
  }
  return out;
}
