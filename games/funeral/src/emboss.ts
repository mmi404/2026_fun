/**
 * The blind-embossed vignette. No ink: every shape is drawn three times, a shadow pushed down and
 * right, a light pushed up and left, and a face close to the colour of the card. One light, from
 * the top left. Incised detail reverses the two offsets.
 */
import { seededRandom } from '../../../shared/random';

const f = (n: number) => +n.toFixed(1);

/** A hanging willow branch: a thin stem with narrow leaves on both sides. */
function strand(x: number, y: number, lean: number, length: number, rnd: () => number): string {
  const cx = x + lean * 1.1;
  const cy = y + length * 0.15;
  const ex = x + lean + (rnd() - 0.5) * 6;
  const ey = y + length;
  let out = `<path fill="none" stroke-width="0.9" d="M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}"/>`;
  let leaves = '';
  const count = Math.floor(length / 5);
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 0.5);
    const u = 1 - t;
    const px = u * u * x + 2 * u * t * cx + t * t * ex;
    const py = u * u * y + 2 * u * t * cy + t * t * ey;
    const side = i % 2 ? 1 : -1;
    const dx = side * (2.4 + rnd() * 1.4);
    const dy = 5 + rnd() * 2.5;
    leaves += `M${f(px)} ${f(py)}q${f(dx * 1.1)} ${f(dy * 0.25)} ${f(dx)} ${f(dy)}q${f(-dx * 0.9)} ${f(-dy * 0.4)} ${f(-dx)} ${f(-dy)}z`;
  }
  out += `<path stroke-width="0.3" d="${leaves}"/>`;
  return out;
}

function willow(): string {
  const rnd = seededRandom(1888);
  // trunk and boughs, leaning from the right over the urn
  let out =
    '<path stroke-width="0.4" d="M226 172C222 150 226 132 222 112C219 92 214 74 205 60C196 46 182 37 164 34C182 34 196 39 205 46C206 36 200 26 188 20C204 24 213 34 215 48C222 34 236 28 250 30C236 34 226 44 223 58C230 80 233 100 232 120C231 140 235 158 242 172C236 169 233 170 230 172z"/>';
  // where the branches hang from: x, y, lean, length
  const hang: [number, number, number, number][] = [
    [166, 34, -22, 30], [176, 33, -26, 44], [188, 22, -34, 40], [186, 36, -14, 36], [197, 40, -10, 52],
    [196, 24, -20, 26], [206, 30, 2, 30], [220, 40, -6, 30], [232, 31, 8, 62], [244, 30, 18, 76],
    [226, 36, 6, 96], [250, 31, 24, 52], [214, 46, -12, 30], [238, 34, 14, 100], [210, 22, -8, 14],
    [156, 36, -20, 20], [252, 34, 30, 92], [228, 30, -4, 40],
    [180, 40, -30, 56], [170, 30, -34, 22], [192, 46, -16, 24], [242, 36, 8, 56], [256, 38, 22, 66],
    [222, 34, 12, 80], [258, 34, 34, 62], [202, 36, -22, 46], [234, 42, -2, 70], [248, 40, 2, 108],
  ];
  for (const [x, y, lean, length] of hang) out += strand(x, y, lean, length, rnd);
  // a few crown sprays so the top is not bare
  for (let i = 0; i < 12; i++) out += strand(166 + i * 8.5, 24 + Math.abs(i - 6) * 1.6 + rnd() * 5, (i - 6) * 4.5, 16 + rnd() * 12, rnd);
  return out;
}

const urn = `
<path d="M108 172v-9h84v9z"/>
<path d="M116 161v-6h68v6z"/>
<path d="M123 153v-32h54v32z"/>
<path d="M119 119v-7h62v7z"/>
<path d="M138 110c2-4 8-4 8-9h8c0 5 6 5 8 9z"/>
<path d="M146 101c-18-5-25-18-25-32h58c0 14-7 27-25 32z"/>
<path d="M118 69v-6h64v6z"/>
<path d="M126 62c2-10 14-12 20-16h8c6 4 18 6 20 16z"/>
<path d="M147 46c-3-3-3-8 0-10c0-4 2-7 3-9c1 2 3 5 3 9c3 2 3 7 0 10z"/>
<path fill="none" stroke-width="3" d="M122 72c-13-2-15-18-3-18c4 0 6 3 5 6M178 72c13-2 15-18 3-18c-4 0-6 3-5 6"/>`;

const urnCuts = `
<path fill="none" stroke-width="1.6" d="M129 127h42v20h-42z"/>
<path fill="none" stroke-width="1.3" d="M124 75q13 13 26 1q13 12 26-1"/>
<path fill="none" stroke-width="1.2" d="M134 84l4 13M144 87l2 12M156 87l-2 12M166 84l-4 13"/>
<path fill="none" stroke-width="1.1" d="M132 61q4-8 12-11M168 61q-4-8-12-11M142 61l4-10M158 61l-4-10"/>
<path fill="none" stroke-width="1.4" d="M137 137h26M141 142h18M143 132h14"/>`;

/* A broken column: the classic sign of something cut short. */
const column = `
<path d="M28 166v-9h50v9zM33 157v-7h40v7z"/>
<path d="M37 150V72l7-6l5 5l8-13l6 8l6-4v88z"/>
<path d="M13 168l-1-10l13-4l9 6l-2 8z"/>`;

const columnCuts = `
<path fill="none" stroke-width="1.500" d="M44 80v66M53 74v72M62 74v72"/>`;

const hourglass = `
<path d="M75 129h38v6H75zM75 167h38v6H75z"/>
<path d="M81 135c0 11 11 12 11 16s-11 5-11 16h26c0-11-11-12-11-16s11-5 11-16z"/>
<path d="M76 135h3.500v32H76zM108.500 135h3.500v32h-3.500z"/>`;

const hourglassCuts = `
<path stroke-width="0.4" d="M89 146h10l-5 5zM85 165q9-13 18 0z"/>
<path fill="none" stroke-width="0.9" d="M94 152v7"/>`;

/* Stopped at five past five. */
const clock = `
<circle cx="197" cy="156" r="15"/>
<path d="M181 146c-4-8 6-15 12-9zM213 146c4-8-6-15-12-9z"/>
<path fill="none" stroke-width="3" d="M188 169l-4 5M206 169l4 5M197 141v-5l7-4"/>`;

const clockCuts = `
<circle fill="none" stroke-width="1.6" cx="197" cy="156" r="11"/>
<path fill="none" stroke-width="1.8" d="M197 156l4.500 7M197 156l8 4"/>
<path fill="none" stroke-width="1.2" d="M197 147v2M197 163v2M188 156h2M204 156h2"/>`;

const grass = (() => {
  const rnd = seededRandom(27);
  let blades = '';
  for (let x = 4; x < 298; x += 3.4) {
    const h = 3 + rnd() * 6;
    blades += `M${f(x)} 175q${f(rnd() * 3 - 1)} ${f(-h * 0.6)} ${f(rnd() * 7 - 3.5)} ${f(-h)}`;
  }
  return `<path fill="none" stroke-width="1" d="${blades}"/><path d="M4 174q146-4 292 0v2.500q-146-2-292 0z"/>`;
})();

export const SHADOW = '#7f6f52';
export const LIGHT = '#ffffff';
/** face gradient across the vignette, and the floor of an incised line */
export const FACE = ['#f7f1e1', '#e9e0c8'] as const;
export const INCISED = '#e4dabf';

/** One relief layer set: shadow, light, face. `cut` reverses the light for incised lines. */
function relief(id: string, cut = false): string {
  const d = cut ? -1 : 1;
  // the offsets are also set as variables so the pressing sequence can raise them from nothing
  const use = (layer: string, dx: number, dy: number, colour: string, extra = '') =>
    `<use class="${layer}" href="#${id}" style="--x:${dx * d}px;--y:${dy * d}px" transform="translate(${dx * d} ${dy * d})" fill="${colour}" stroke="${colour}" ${extra}/>`;
  return (
    use('shade', 1.6, 1.9, SHADOW, 'filter="url(#soft)"') +
    use('lit', -1.4, -1.5, LIGHT) +
    use('face', 0, 0, cut ? INCISED : 'url(#face)')
  );
}

/** The three groups of shapes, for the share picture, which strikes them on a canvas. */
export const embossGroups = (): readonly { shapes: string; cut: boolean }[] => [
  { shapes: willow(), cut: false },
  { shapes: `${grass}${column}${urn}${hourglass}${clock}`, cut: false },
  { shapes: `${columnCuts}${urnCuts}${hourglassCuts}${clockCuts}`, cut: true },
];

export function embossSvg(): string {
  return `<svg viewBox="0 8 300 174" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="face" gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="260" y2="180">
<stop offset="0" stop-color="${FACE[0]}"/><stop offset="1" stop-color="${FACE[1]}"/>
</linearGradient>
<filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.6"/></filter>
<g id="back" stroke-linecap="round" stroke-linejoin="round">${willow()}</g>
<g id="front" stroke-linecap="round" stroke-linejoin="round">${grass}${column}${urn}${hourglass}${clock}</g>
<g id="cuts" stroke-linecap="round" stroke-linejoin="round">${columnCuts}${urnCuts}${hourglassCuts}${clockCuts}</g>
</defs>
${relief('back')}${relief('front')}${relief('cuts', true)}
</svg>`;
}
