/** The explosion, in the letterpress style: the label torn open, ink splattered, the tiger singed.
    Seeded, so a bomb always bursts the same way. */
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

const dot = (x: number, y: number, r: number, ink: string) =>
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="var(--${ink})"/>`;

export function boomArt(seed: number): string {
  const random = seededRandom(seed);
  // ink thrown outwards: streaks with a heavy drop at the end
  let splat = `<polygon points="${jagged(random, 17, 96, 138, 26)}" fill="var(--black)"/>`;
  for (let i = 0; i < 26; i++) {
    const a = random() * Math.PI * 2;
    const far = 118 + random() * 52;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    if (i % 2) splat += `<path d="M${(c * 70 - s * 5).toFixed(1)} ${(s * 70 + c * 5).toFixed(1)}L${(c * far).toFixed(1)} ${(s * far).toFixed(1)}L${(c * 70 + s * 5).toFixed(1)} ${(s * 70 - c * 5).toFixed(1)}Z" fill="var(--black)"/>`;
    splat += dot(c * (far + 4), s * (far + 4), 2 + random() * 6, 'black');
  }
  // the paper itself burst: two ragged stars of bare paper and yellow
  const tear = `<polygon points="${jagged(random, 13, 88, 126, 18)}" fill="var(--paper)"/>
    <polygon points="${jagged(random, 11, 70, 104, 14)}" fill="var(--yellow)"/>`;
  // shreds of the cracker
  let shreds = '';
  for (let i = 0; i < 16; i++) {
    const a = random() * Math.PI * 2;
    const far = 100 + random() * 62;
    shreds += `<path d="M-11 -5L9 -7L5 1L12 7L-8 6L-4 0Z" transform="translate(${(Math.cos(a) * far).toFixed(1)} ${(Math.sin(a) * far).toFixed(1)}) rotate(${(random() * 360).toFixed(0)}) scale(${(0.6 + random()).toFixed(2)})" fill="var(--${i % 3 ? 'red' : 'paper'})" stroke="var(--black)" stroke-width="1.5"/>`;
  }
  // soot on the face, in black dots and solid smears
  let soot = '';
  for (const [x, y, r] of [[-50, 16, 27], [46, -38, 24], [52, 38, 19], [-12, -52, 15]] as const) {
    soot += `<polygon transform="translate(${x} ${y})" points="${jagged(random, 9, r * 0.7, r * 1.15, 6)}" fill="url(#soot)"/>`;
  }
  // frizzled fur standing on end
  const frizz = `<polygon points="${jagged(random, 27, 66, 94, 10)}" fill="var(--black)"/>`;
  // smoke: a lumpy cloud off each ear, outlined only round the outside, shaded in fine dots
  const cloud = (x: number, y: number, size: number) => {
    const lumps = [[0, 0, 17], [-15, -13, 12], [3, -21, 14], [17, -9, 10], [-6, -36, 9], [8, -43, 6]] as const;
    const circles = (paint: string, grow: number) =>
      lumps.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r + grow}" fill="${paint}"/>`).join('');
    return `<g transform="translate(${x} ${y}) scale(${size})">${circles('var(--black)', 3)}${circles('var(--paper)', 0)}<g transform="translate(3 3)">${circles('url(#smoke)', -5)}</g></g>`;
  };
  return `<svg viewBox="-172 -172 344 344" aria-hidden="true" focusable="false">
    <defs><pattern id="smoke" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="0.9" fill="var(--black)"/></pattern><pattern id="soot" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3" cy="3" r="2.3" fill="var(--black)"/></pattern></defs>
    ${splat}${tear}${shreds}
    <g transform="translate(0 14)">${frizz}<g transform="rotate(-7)">${head('singed')}${soot}</g></g>
    ${cloud(-78, -76, 1.35)}${cloud(82, -90, 0.95)}
  </svg>`;
}
