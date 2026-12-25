/** The fuse: one plain black cord round the screen, which burns away clockwise from the top centre. */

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

/** Draws the fuse into an svg of the given pixel size, burnt by `progress` (0 whole, 1 gone). */
export function drawBorder(svg: SVGSVGElement, w: number, h: number, progress: number): void {
  const p = clamp(progress);
  if (svg.dataset.size !== `${w}x${h}`) {
    svg.dataset.size = `${w}x${h}`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `
      <path class="cord" d="${borderPath(w, h)}" pathLength="1000" fill="none" stroke="var(--black)" stroke-width="8" stroke-linejoin="round"/>
      <g class="flame"><g class="flicker">
        <polygon points="${spark(20, 9)}" fill="var(--red)"/>
        <polygon points="${spark(11, 8, 0.4)}" fill="var(--paper)"/>
      </g></g>`;
  }
  svg.dataset.burn = String(p);
  const gone = p * 1000;
  svg.querySelector('.cord')!.setAttribute('stroke-dasharray', `0 ${gone.toFixed(1)} ${(1000 - gone).toFixed(1)} 0`);
  const flame = svg.querySelector('.flame')!;
  if (p > 0 && p < 1) {
    const at = burnPoint(w, h, p);
    flame.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
    flame.removeAttribute('display');
  } else flame.setAttribute('display', 'none');
}
