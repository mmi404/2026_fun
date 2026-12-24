/** The label's black border, which is also the fuse: it burns away clockwise from the top centre. */
import { seededRandom } from '../../../shared/random';
import { BORDER_TEXT } from './strings';

export const BAND = 20;

export interface Point {
  x: number;
  y: number;
}

const clamp = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/** The middle line of the band, clockwise from the top centre. */
export function borderPath(w: number, h: number, band = BAND): string {
  const m = band / 2;
  return `M${w / 2} ${m}H${w - m}V${h - m}H${m}V${m}H${w / 2}`;
}

/** Where the flame is after `progress` of the way round. */
export function burnPoint(w: number, h: number, progress: number, band = BAND): Point {
  const m = band / 2;
  const points: Point[] = [
    { x: w / 2, y: m },
    { x: w - m, y: m },
    { x: w - m, y: h - m },
    { x: m, y: h - m },
    { x: m, y: m },
    { x: w / 2, y: m },
  ];
  const lengths = points.slice(1).map((p, i) => Math.abs(p.x - points[i]!.x) + Math.abs(p.y - points[i]!.y));
  let left = clamp(progress) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    const length = lengths[i]!;
    if (left <= length && length > 0) {
      const a = points[i]!;
      const b = points[i + 1]!;
      return { x: a.x + ((b.x - a.x) * left) / length, y: a.y + ((b.y - a.y) * left) / length };
    }
    left -= length;
  }
  return points[0]!;
}

/** A ragged many-pointed star, for the flame and its core. */
function spark(r: number, points: number, turn = 0): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 ? r * 0.38 : r * (i % 4 ? 0.72 : 1);
    const angle = turn + (i * Math.PI) / points;
    return `${(Math.cos(angle) * radius).toFixed(1)},${(Math.sin(angle) * radius).toFixed(1)}`;
  }).join(' ');
}

/** Latin runs are set in the display face; Bangla keeps the heavy weight it inherits. */
const scripts = (text: string) => text.replace(/[A-Z0-9][A-Z0-9 ]*[A-Z0-9]/g, '<tspan class="latin">$&</tspan>');

function words(w: number, h: number): string {
  const m = BAND / 2;
  const at = (text: string, x: number, y: number, turn: number, room: number) => {
    const estimate = text.length * 8.2;
    const squeeze = estimate > room ? ` textLength="${room}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<text class="edge" transform="translate(${x} ${y}) rotate(${turn})"${squeeze}>${scripts(text)}</text>`;
  };
  const star = (x: number, y: number) =>
    `<polygon class="edge-star" transform="translate(${x} ${y})" points="${spark(7, 8)}"/>`;
  return [
    at(BORDER_TEXT.top, w / 2, m, 0, w - 70),
    at(BORDER_TEXT.right, w - m, h / 2, 90, h - 90),
    at(BORDER_TEXT.bottom, w / 2, h - m, 0, w - 70),
    at(BORDER_TEXT.left, m, h / 2, -90, h - 90),
    star(m, m),
    star(w - m, m),
    star(w - m, h - m),
    star(m, h - m),
  ].join('');
}

/** A ragged flake of burnt paper. */
function flake(x: number, y: number, r: number, random: () => number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 + random();
    const d = r * (0.45 + random() * 0.9);
    return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
  }).join(' ');
}

/** Char along both edges where the border has been, with embers still glowing behind the flame. */
function ash(w: number, h: number, p: number): string {
  const length = 2 * (w + h - 2 * BAND);
  const random = seededRandom(1965);
  let out = '';
  for (let at = 0; at < p * length; at += 3.4) {
    const point = burnPoint(w, h, at / length);
    const behind = p * length - at;
    for (const side of [-1, 1]) {
      // flakes hug the two edges of the band, a few drift into the middle
      const off = side * (BAND / 2 - 1 - random() * random() * 9);
      const upright = Math.abs(point.x - BAND / 2) < 0.6 || Math.abs(point.x - w + BAND / 2) < 0.6;
      const x = point.x + (upright ? off : random() * 3);
      const y = point.y + (upright ? random() * 3 : off);
      const ember = behind < 60 && random() < 0.45;
      out += `<polygon points="${flake(x, y, 1 + random() * 2.8, random)}" class="${ember ? 'ember' : 'char'}" fill="var(--${ember ? 'red' : 'black'})"/>`;
    }
  }
  return out;
}

/** Draws the border into an svg of the given pixel size, burnt by `progress` (0 whole, 1 gone). */
export function drawBorder(svg: SVGSVGElement, w: number, h: number, progress: number): void {
  const p = clamp(progress);
  const path = borderPath(w, h);
  const burnt = `${(p * 1000).toFixed(1)} 1000`;
  const flame = burnPoint(w, h, p);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.dataset.burn = String(p);
  svg.innerHTML = `
    <pattern id="scorch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.5" cy="2.5" r="1.1" fill="var(--black)"/></pattern>
    <mask id="unburnt" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
      <rect width="${w}" height="${h}" fill="#fff"/>
      ${p > 0 ? `<path d="${path}" pathLength="1000" fill="none" stroke="#000" stroke-width="${BAND + 6}" stroke-dasharray="${burnt}"/>` : ''}
    </mask>
    ${p > 0 ? `<path d="${path}" pathLength="1000" fill="none" stroke="var(--paper)" stroke-width="${BAND}" stroke-dasharray="${burnt}"/><path d="${path}" pathLength="1000" fill="none" stroke="url(#scorch)" stroke-width="${BAND}" stroke-dasharray="${burnt}"/><g class="ash">${ash(w, h, p)}</g>` : ''}
    <g mask="url(#unburnt)">
      <path class="band" d="${path}" fill="none" stroke="var(--black)" stroke-width="${BAND}" stroke-linejoin="miter"/>
      ${words(w, h)}
    </g>
    ${
      p > 0 && p < 1
        ? `<g class="flame" transform="translate(${flame.x.toFixed(1)} ${flame.y.toFixed(1)})">
      <g class="flicker">
        <polygon points="${spark(19, 9)}" fill="var(--red)" stroke="var(--black)" stroke-width="1.5"/>
        <polygon points="${spark(11, 8, 0.4)}" fill="var(--yellow)"/>
        <circle r="3" fill="var(--paper)"/>
      </g>
    </g>`
        : ''
    }`;
}
