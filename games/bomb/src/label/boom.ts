/** The explosion: one ragged burst, a few shreds of the cracker, and the tiger singed.
    Flat inks only. Seeded, so a bomb always bursts the same way. */
import { seededRandom } from '../../../../shared/random';
import { head } from './mascot';

type Random = () => number;

function jagged(random: Random, points: number, inner: number, outer: number, wobble: number): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = (i % 2 ? inner : outer) + (random() - 0.5) * wobble;
    const a = (i * Math.PI) / points + (random() - 0.5) * 0.14;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
}

export function boomArt(seed: number): string {
  const random = seededRandom(seed);
  const burst = `<polygon points="${jagged(random, 17, 100, 158, 22)}" fill="var(--black)"/>`;
  const tear = `<polygon points="${jagged(random, 13, 84, 122, 16)}" fill="var(--yellow)"/>`;
  // shreds of the cracker
  let shreds = '';
  for (let i = 0; i < 8; i++) {
    const a = ((i + random() * 0.6) * Math.PI) / 4;
    const far = 132 + random() * 26;
    shreds += `<path d="M-11 -5L9 -7L5 1L12 7L-8 6L-4 0Z" transform="translate(${(Math.cos(a) * far).toFixed(1)} ${(Math.sin(a) * far).toFixed(1)}) rotate(${(random() * 360).toFixed(0)}) scale(${(1.1 + random() * 0.7).toFixed(2)})" fill="var(--paper)" stroke="var(--black)" stroke-width="1.5"/>`;
  }
  // frizzled fur standing on end
  const frizz = `<polygon points="${jagged(random, 27, 66, 94, 10)}" fill="var(--black)"/>`;
  return `<svg viewBox="-172 -172 344 344" aria-hidden="true" focusable="false">
    ${burst}${tear}${shreds}
    <g transform="translate(0 14)">${frizz}<g transform="rotate(-7)">${head('singed')}</g></g>
  </svg>`;
}
