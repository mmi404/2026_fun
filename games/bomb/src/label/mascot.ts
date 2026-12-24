/** The label's artwork: sun rays, a proud and slightly worried tiger, and his festival cracker.
    Flat fills of the four inks; the black "plate" is printed a little out of register. */
import type { Label } from '../brand';

const star = (cx: number, cy: number, r: number, points: number, inner = 0.45, turn = -Math.PI / 2) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 ? r * inner : r;
    const a = turn + (i * Math.PI) / points;
    return `${(cx + Math.cos(a) * radius).toFixed(1)},${(cy + Math.sin(a) * radius).toFixed(1)}`;
  }).join(' ');

/** A left-hand shape plus its mirror image: the label is strictly symmetric. */
const twin = (shape: string) => `${shape}<g transform="scale(-1 1)">${shape}</g>`;

/** Fills first, then the same outlines in black, shifted: cheap printing. */
const plate = (fill: string, d: string, line = 3.5) =>
  `<path d="${d}" fill="var(--${fill})"/><path d="${d}" fill="none" stroke="var(--black)" stroke-width="${line}" stroke-linejoin="round" transform="translate(1.6 -1.1)"/>`;

function rays(count: number, ink: 'red' | 'black'): string {
  const r = 150;
  const step = (2 * Math.PI) / count;
  let out = '';
  for (let i = 0; i < count; i++) {
    const a = i * step - Math.PI / 2;
    const x = (at: number, radius = r) => `${(Math.cos(at) * radius).toFixed(1)} ${(Math.sin(at) * radius).toFixed(1)}`;
    out += `<path d="M0 0L${x(a - step * 0.25)}A${r} ${r} 0 0 1 ${x(a + step * 0.25)}Z" fill="var(--${ink})"/>`;
  }
  return out;
}

/** Small printed flowers filling the four corners round the sun. */
function corners({ scheme }: Label): string {
  const [petals, heart] = scheme === 'black' ? ['black', 'red'] : ['red', 'black'];
  return [-1, 1]
    .flatMap((x) => [-1, 1].map((y) => [x * 146, y * 140] as const))
    .map(([x, y]) => `<polygon points="${star(x, y, 22, 8, 0.6)}" fill="var(--${petals})"/><polygon points="${star(x + 1.5, y - 1, 11, 8, 0.6)}" fill="var(--yellow)"/><circle cx="${x}" cy="${y}" r="4.5" fill="var(--${heart})"/>`)
    .join('');
}

function sun({ scheme, rays: count }: Label): string {
  const ray = scheme === 'black' ? 'black' : 'red';
  return `
    <circle r="150" fill="var(--paper)"/>
    ${rays(count, ray)}
    ${scheme === 'twin' ? `<circle r="150" fill="url(#dots-yellow)"/>` : ''}
    <circle r="150" fill="none" stroke="var(--black)" stroke-width="7" transform="translate(1.8 -1.2)"/>
    <circle r="157" fill="none" stroke="var(--red)" stroke-width="3"/>`;
}

/** A long cracker lying along the x axis, centred on 0,0, fuse leaving the right end. */
export function cracker(length: number, fuse: string, tip: [number, number]): string {
  const half = length / 2;
  const h = 17;
  const body = `M${-half} ${-h}H${half}V${h}H${-half}Z`;
  const band = (x: number, w: number) => plate('paper', `M${x} ${-h}h${w}v${h * 2}h${-w}Z`, 2.5);
  return `
    <path d="M${half} 0${fuse}" fill="none" stroke="var(--black)" stroke-width="5" stroke-linecap="round"/>
    <path d="M${half} 0${fuse}" fill="none" stroke="var(--paper)" stroke-width="2" stroke-dasharray="3 5"/>
    ${plate('red', body, 4)}
    ${band(-half + 9, 11)}${band(half - 20, 11)}
    <path d="M${-half + 26} ${-h + 6}H${half - 26}M${-half + 26} ${h - 6}H${half - 26}" stroke="var(--yellow)" stroke-width="2.5" fill="none"/>
    <text class="cracker-name" text-anchor="middle" dominant-baseline="central" y="1">2026</text>
    <polygon points="${star(-48, 0, 8, 5)}" fill="var(--yellow)"/><polygon points="${star(48, 0, 8, 5)}" fill="var(--yellow)"/>
    <g transform="translate(${tip[0]} ${tip[1]})"><g class="flicker">
      <polygon points="${star(0, 0, 25, 9)}" fill="var(--red)" stroke="var(--black)" stroke-width="2"/>
      <polygon points="${star(0, 0, 14, 8)}" fill="var(--yellow)"/>
      <circle r="4" fill="var(--paper)"/>
    </g></g>`;
}

/** proud and worried as printed; "flipped" is upside down with its tongue out (the turned rule);
    "happy" has got rid of the cracker; "singed" has not. */
export type Mood = 'worried' | 'flipped' | 'happy' | 'singed';

const line = (d: string, width = 6, ink = 'black') =>
  `<path d="${d}" fill="none" stroke="var(--${ink})" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const tongue = plate('red', 'M-14 34C-18 62 -16 80 0 82C16 80 18 62 14 34C6 42 -6 42 -14 34Z', 3.5) + line('M0 44V68', 3);

/* The tiger's head, centred on 0,0, about 150 wide. */
export function head(mood: Mood = 'worried'): string {
  const ear = `${plate('red', 'M-66 -30C-84 -62 -66 -84 -34 -66Z')}<path d="M-64 -44C-72 -62 -60 -70 -46 -60Z" fill="var(--paper)"/>`;
  const face = 'M0 -68C40 -68 68 -46 70 -12C78 4 76 14 86 22C74 24 72 28 76 40C62 38 58 42 60 52C44 50 30 66 0 66C-30 66 -44 50 -60 52C-58 42 -62 38 -76 40C-72 28 -74 24 -86 22C-76 14 -78 4 -70 -12C-68 -46 -40 -68 0 -68Z';
  const stripe = (d: string) => `<path d="${d}" fill="var(--black)"/>`;
  const stripes = [
    'M-66 -18L-38 -12L-68 -5Z',
    'M-72 4L-48 6L-70 17Z',
    'M-52 -46L-31 -32L-57 -34Z',
  ].map(stripe).join('');
  // a worried brow: the inner ends lift
  const eye = `
    <path d="M-48 -10C-42 -28 -16 -28 -12 -8C-22 2 -40 2 -48 -10Z" fill="var(--paper)" stroke="var(--black)" stroke-width="3"/>
    <path d="M-52 -26C-40 -28 -24 -34 -12 -44C-14 -36 -20 -29 -26 -26C-34 -22 -44 -22 -52 -26Z" fill="var(--black)"/>`;
  const open = `${twin(eye)}
    <g class="pupils"><circle cx="-26" cy="-11" r="6.5" fill="var(--black)"/><circle cx="33" cy="-11" r="6.5" fill="var(--black)"/>
      <circle cx="-24" cy="-13" r="2" fill="var(--paper)"/><circle cx="35" cy="-13" r="2" fill="var(--paper)"/></g>`;
  // one eye wide and spinning, the other screwed shut
  const mad = `<circle cx="-29" cy="-14" r="20" fill="var(--paper)" stroke="var(--black)" stroke-width="4"/>
    ${line('M-29 -14c4 0 4 -6 -1 -6c-8 0 -9 13 1 13c13 0 13 -20 -1 -20c-16 0 -18 27 1 27', 3.5, 'red')}
    ${line('M16 -24L44 -12L16 -2', 7)}`;
  const shut = twin(line('M-46 -8Q-30 -30 -14 -8', 7));
  const crossed = `<g fill="var(--paper)">${twin('<circle cx="-30" cy="-13" r="17"/>')}</g>
    ${twin(line('M-41 -24L-19 -2M-19 -24L-41 -2', 7))}`;
  const eyes = { worried: open, flipped: mad, happy: shut, singed: crossed }[mood];
  const mouth =
    mood === 'happy'
      ? plate('red', 'M-24 33Q0 72 24 33Q0 42 -24 33Z', 3.5)
      : mood === 'worried'
        ? line('M0 20V31M-13 39Q-6 30 0 31Q6 30 13 39', 3.5)
        : `${line('M0 20V34M-22 34Q0 46 22 34', 3.5)}${tongue}`;
  const sweat =
    mood === 'worried'
      ? '<path class="sweat" d="M62 -52C70 -40 74 -32 67 -28C60 -25 55 -33 62 -52Z" fill="var(--paper)" stroke="var(--black)" stroke-width="2.5"/>'
      : '';
  return `
    ${twin(ear)}
    ${plate('yellow', face, 4)}
    <path d="M0 -68C40 -68 68 -46 70 -12C40 -44 -40 -44 -70 -12C-68 -46 -40 -68 0 -68Z" fill="url(#dots-red)"/>
    ${twin(stripes)}
    ${stripe('M0 -38L-7 -60L0 -66L7 -60Z')}${twin(stripe('M-10 -40L-30 -61L-20 -63Z'))}
    ${eyes}
    ${plate('paper', 'M0 12C-12 4 -40 6 -42 26C-44 46 -20 54 0 46C20 54 44 46 42 26C40 6 12 4 0 12Z', 3)}
    ${twin(`<g stroke="var(--black)" stroke-width="2" fill="none"><path d="M-30 26L-84 34M-28 33L-80 50"/></g><circle cx="-24" cy="23" r="1.8" fill="var(--black)"/><circle cx="-18" cy="31" r="1.8" fill="var(--black)"/><circle cx="-29" cy="32" r="1.8" fill="var(--black)"/>`)}
    ${plate('red', 'M-13 5H13L0 20Z', 3)}
    ${mouth}
    ${sweat}`;
}

const paw = (x: number, y: number, turn = 0) => `
  <g transform="translate(${x} ${y}) rotate(${turn})">
    ${plate('yellow', 'M-22 -14C-22 -30 22 -30 22 -14L20 14C20 28 -20 28 -20 14Z', 3.5)}
    <path d="M-8 -26V-10M8 -26V-10" stroke="var(--black)" stroke-width="3" fill="none"/>
    <path d="M-21 6L-6 10L-21 16Z" fill="var(--black)"/>
  </g>`;

function chest(): string {
  const body = 'M-70 42C-92 62 -100 108 -96 140L96 140C100 108 92 62 70 42C40 30 -40 30 -70 42Z';
  return `
    ${plate('yellow', body, 4)}
    ${plate('paper', 'M0 48C24 52 42 90 36 140L-36 140C-42 90 -24 52 0 48Z', 3)}
    ${twin('<path d="M-92 82L-58 90L-94 100Z M-96 112L-62 120L-96 130Z" fill="var(--black)"/>')}`;
}

/** Everything inside the ring is clipped to the sun; the cracker may break out of it. */
export function medallion(label: Label, mood: Mood = 'worried'): string {
  // upside down: the whole head, about its own middle
  const flippedPose = () => `
    <g transform="translate(0 -36) rotate(180)">${head('flipped')}</g>
    <g transform="translate(0 92)">${cracker(232, 'c34 2 40 -30 20 -46c-14 -12 -4 -30 10 -30', [146, -76])}</g>
    ${paw(-58, 94)}${paw(58, 94)}`;
  // both paws up, nothing in them
  const happyPose = () => `
    <g transform="translate(0 0)">${head('happy')}</g>
    ${paw(-104, 6, -24)}${paw(104, 6, 24)}`;
  const chestPose = () => `
    <g transform="translate(0 -30)">${head()}</g>
    <g transform="translate(0 80)">${cracker(232, 'c34 2 40 -30 20 -46c-14 -12 -4 -30 10 -30', [146, -76])}</g>
    ${paw(-58, 82)}${paw(58, 82)}`;
  const mouthPose = () => `
    <g transform="translate(0 -26)">${head()}</g>
    <g transform="translate(0 15) rotate(-4)">${cracker(206, 'c36 4 44 -26 30 -46c-8 -14 0 -26 8 -30', [141, -76])}</g>
    ${paw(-52, 104, -14)}${paw(52, 104, 14)}`;
  const overheadPose = () => `
    <g transform="translate(0 26)">${head()}</g>
    <g transform="translate(0 -88)">${cracker(216, 'c30 0 38 20 26 40c-8 14 0 24 10 24', [144, 64])}</g>
    ${paw(-64, -82, -18)}${paw(64, -82, 18)}`;
  const pose =
    mood === 'flipped' ? flippedPose : mood === 'happy' ? happyPose : { chest: chestPose, mouth: mouthPose, overhead: overheadPose }[label.pose];
  const lift = mood === 'worried' && label.pose === 'overhead' ? 26 : 0;
  return `<svg viewBox="-172 -164 344 328" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="inside"><circle r="147"/></clipPath>
      <pattern id="dots-red" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="2" fill="var(--red)"/></pattern>
      <pattern id="dots-yellow" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><circle cx="4" cy="4" r="2.6" fill="var(--yellow)"/></pattern>
    </defs>
    ${corners(label)}
    ${sun(mood === 'flipped' ? { ...label, scheme: 'black' } : label)}
    <g clip-path="url(#inside)"><g transform="translate(0 ${lift})">${chest()}</g></g>
    ${pose()}
  </svg>`;
}
