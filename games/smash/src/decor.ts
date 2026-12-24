/** What a run of smashes earns, painted onto the panel: garlands, then kites, then a crown. */
import { BLUE, GREEN, INK, LIME, ORANGE, PINK, RED, SKY, YELLOW } from './art/palette';
import type { Layout } from './layout';

export const REWARDS = [3, 5, 10] as const;

const n = (v: number) => v.toFixed(1);

/** A string of marigolds sagging from (x0,y0) to (x1,y1). */
function marigolds(x0: number, y0: number, x1: number, y1: number, sag: number): string {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2 + sag;
  let out = `<path d="M${n(x0)} ${n(y0)}Q${n(mx)} ${n(my)} ${n(x1)} ${n(y1)}" fill="none" stroke="${GREEN}" stroke-width="3"/>`;
  const count = Math.round(Math.hypot(x1 - x0, y1 - y0) / 11);
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * mx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * my + t * t * y1;
    const color = i % 2 ? ORANGE : YELLOW;
    out += `<circle cx="${n(x)}" cy="${n(y)}" r="6.4" fill="${color}" stroke="${INK}" stroke-width="1.3"/>`;
    out += `<circle cx="${n(x)}" cy="${n(y)}" r="3.4" fill="none" stroke="${i % 2 ? YELLOW : ORANGE}" stroke-width="1.6" stroke-dasharray="2 1.6"/>`;
  }
  return out;
}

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
  const { w, edge, title, field } = l;
  let out = '';
  if (smashes >= REWARDS[0]) {
    out += marigolds(edge - 4, edge + 46, edge + 74, edge - 4, 14) + marigolds(w - edge + 4, edge + 46, w - edge - 74, edge - 4, 14);
  }
  if (smashes >= REWARDS[1]) {
    out += kite(edge + 24, field.y0 + 34, -24, RED, SKY) + kite(w - edge - 24, field.y0 + 58, 22, BLUE, LIME);
  }
  if (smashes >= REWARDS[2]) {
    const x = w / 2;
    const y = title.y - 2;
    out +=
      `<path d="M${x - 40} ${y + 8}L${x - 46} ${y - 22}L${x - 22} ${y - 8}L${x} ${y - 28}L${x + 22} ${y - 8}L${x + 46} ${y - 22}L${x + 40} ${y + 8}Z" fill="${YELLOW}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M${x - 38} ${y + 2}H${x + 38}" stroke="${ORANGE}" stroke-width="5"/>` +
      [-46, 0, 46].map((dx) => `<circle cx="${x + dx}" cy="${y - (dx ? 23 : 29)}" r="5" fill="${PINK}" stroke="${INK}" stroke-width="1.6"/>`).join('') +
      [-22, 0, 22].map((dx) => `<path d="M${x + dx} ${y - 4}l5 6-5 6-5-6z" fill="${dx ? BLUE : RED}" stroke="${INK}" stroke-width="1.2"/>`).join('');
  }
  return out;
}
