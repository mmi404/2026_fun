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

const xy = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;

/** A place on the band, given as distance along a side (clockwise) and depth from the outer edge. */
function onSide(w: number, h: number, side: number) {
  return (u: number, v: number): string =>
    side === 0 ? xy(u, v) : side === 1 ? xy(w - v, u) : side === 2 ? xy(w - u, h - v) : xy(v, h - u);
}

/** What the whole band looks like once burnt; the drawing reveals it as far as the flame has been.
    Each side: char left clinging along the inner edge, its torn rim wandering deep and shallow with
    an ember line on it, and bare paper beyond, strewn with crumbs of ash. */
function char(w: number, h: number): string {
  const random = seededRandom(1965);
  let out = '';
  for (let side = 0; side < 4; side++) {
    const at = onSide(w, h, side);
    const length = side % 2 ? h : w;
    // the torn rim, as depth from the outer edge: a slow wander with sharp teeth on it
    const rim: [number, number][] = [[0, 9]];
    let drift = 10;
    for (let u = 0; u < length; ) {
      u = Math.min(length, u + 2 + random() * 5);
      drift = Math.min(13, Math.max(7, drift + (random() - 0.5) * 5));
      const bite = random() < 0.13 ? (random() < 0.5 ? -5 : 4) : 0;
      rim.push([u, Math.min(16, Math.max(3, drift + bite + (random() - 0.5) * 3))]);
    }
    const line = rim.map(([u, v]) => at(u, v)).join(' ');
    out += `<polygon class="char" points="${at(0, BAND)} ${line} ${at(length, BAND)}" fill="var(--black)"/>
      <polyline class="ember" points="${line}" fill="none" stroke="var(--red)" stroke-width="2.4" stroke-linejoin="bevel"/>
      <polyline points="${line}" fill="none" stroke="var(--yellow)" stroke-width="1.2" stroke-dasharray="3 ${side % 2 ? 29 : 19} 6 37"/>`;
    // ash: flakes of all sizes, a few still clinging near the outer edge
    for (let u = 1; u < length; u += 1.5 + random() * 5) {
      const v = 1 + random() ** 2 * 7;
      const r = 0.4 + random() ** 3 * 2.6;
      out += `<polygon points="${[at(u - r, v), at(u - r * 0.2, v - r * 0.8), at(u + r, v - r * 0.1), at(u + r * 0.2, v + r * 0.6)].join(' ')}" fill="var(--black)"/>`;
    }
    // pale cracks through the char
    for (let u = 12; u < length - 3; u += 14 + random() * 30) {
      out += `<polyline points="${at(u, 14)} ${at(u + 3, 16)} ${at(u + 1, BAND)}" fill="none" stroke="var(--paper)" stroke-width="0.8"/>`;
    }
  }
  return out;
}

/** The layers that never change for one size of label. */
function paint(svg: SVGSVGElement, w: number, h: number): void {
  const path = borderPath(w, h);
  const mask = (id: string, ground: string, stroke: string, width: number) =>
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
      <rect width="${w}" height="${h}" fill="${ground}"/>
      <path class="reach" d="${path}" pathLength="1000" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="0 1001"/>
    </mask>`;
  svg.innerHTML = `
    ${mask('unburnt', '#fff', '#000', BAND + 6)}
    ${mask('burnt', '#000', '#fff', BAND + 1)}
    <g class="ash" mask="url(#burnt)">
      <path d="${path}" fill="none" stroke="var(--paper)" stroke-width="${BAND}" stroke-linejoin="miter"/>
      ${char(w, h)}
    </g>
    <g mask="url(#unburnt)">
      <path class="band" d="${path}" fill="none" stroke="var(--black)" stroke-width="${BAND}" stroke-linejoin="miter"/>
      ${words(w, h)}
    </g>
    <g class="flame">
      <g class="flicker">
        <polygon points="${spark(19, 9)}" fill="var(--red)" stroke="var(--black)" stroke-width="1.5"/>
        <polygon points="${spark(11, 8, 0.4)}" fill="var(--yellow)"/>
        <circle r="3" fill="var(--paper)"/>
      </g>
    </g>`;
  svg.dataset.size = `${w}x${h}`;
}

/** Draws the border into an svg of the given pixel size, burnt by `progress` (0 whole, 1 gone). */
export function drawBorder(svg: SVGSVGElement, w: number, h: number, progress: number): void {
  const p = clamp(progress);
  if (svg.dataset.size !== `${w}x${h}`) {
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    paint(svg, w, h);
  }
  svg.dataset.burn = String(p);
  for (const reach of svg.querySelectorAll('.reach')) reach.setAttribute('stroke-dasharray', `${(p * 1000).toFixed(1)} 1001`);
  svg.querySelector('.ash')!.setAttribute('visibility', p > 0 ? 'visible' : 'hidden');
  const flame = svg.querySelector('.flame')!;
  if (p > 0 && p < 1) {
    const at = burnPoint(w, h, p);
    flame.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
    flame.removeAttribute('display');
  } else flame.setAttribute('display', 'none');
}
