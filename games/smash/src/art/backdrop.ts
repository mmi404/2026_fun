/** The whole painted back panel except the lettering: tin, flower band, sky of rays, pond and birds. */
import type { Layout } from '../layout';
import { bird, motifDefs, peacock, stamp } from './motifs';
import { BLUE, BLUE_DEEP, CREAM, GREEN, GREEN_DEEP, INK, LIME, PINK, PINK_DEEP, PINK_LIGHT, RED, RED_DEEP, RED_LIGHT, SKY, YELLOW, ORANGE } from './palette';

const n = (v: number) => v.toFixed(1);

/** Rays fanning out from a point, alternating with the ground colour. */
function rays(cx: number, cy: number, r: number, count: number, color: string): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const b = a + (Math.PI / count) * 0.95;
    d += `M${n(cx)} ${n(cy)}L${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}L${n(cx + Math.cos(b) * r)} ${n(cy + Math.sin(b) * r)}Z`;
  }
  return `<path d="${d}" fill="${color}"/>`;
}

/** A circle whose rim is a row of bumps. */
function scalloped(cx: number, cy: number, r: number, bumps: number, fill: string, width = 2): string {
  let d = '';
  for (let i = 0; i <= bumps; i++) {
    const a = (i / bumps) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    const br = (Math.PI * r) / bumps;
    d += i === 0 ? `M${n(x)} ${n(y)}` : `A${n(br)} ${n(br)} 0 0 1 ${n(x)} ${n(y)}`;
  }
  return `<path d="${d}Z" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;
}

/** A vine with roses, blossoms and leaves running from (0,0) to (len,0), `band` wide. */
function garland(len: number, band: number, first: number): string {
  const count = Math.max(2, Math.round(len / (band * 1.55)));
  const step = len / count;
  const s = band / 27;
  let vine = `M0 0`;
  for (let i = 0; i < count; i++) {
    vine += `Q${n(step * (i + 0.5))} ${n(i % 2 ? -band * 0.42 : band * 0.42)} ${n(step * (i + 1))} 0`;
  }
  let out = `<path d="${vine}" fill="none" stroke="${INK}" stroke-width="${n(4 * s)}"/><path d="${vine}" fill="none" stroke="${LIME}" stroke-width="${n(2 * s)}"/>`;
  for (let i = 0; i < count; i++) {
    const x = step * (i + 0.5);
    const up = i % 2 ? 1 : -1;
    // leaves reach both ways from between the flowers, buds and dots fill the gaps
    out += stamp('leaf', step * i, 0, s * 0.82, up * 38) + stamp('leaf', step * i, 0, s * 0.82, 180 + up * 38);
    out += stamp('leaf', step * i, 0, s * 0.62, -up * 52) + stamp('leaf', step * i, 0, s * 0.62, 180 - up * 52);
    out += `<circle cx="${n(x - step * 0.3)}" cy="${n(up * band * 0.3)}" r="${n(2.1 * s)}" fill="#fff"/><circle cx="${n(x + step * 0.3)}" cy="${n(up * band * 0.3)}" r="${n(2.1 * s)}" fill="#fff"/>`;
    out += `<circle cx="${n(x)}" cy="${n(-up * band * 0.34)}" r="${n(2.4 * s)}" fill="${ORANGE}" stroke="${INK}" stroke-width=".8"/>`;
    const kind = ['rose', 'blossom', 'rose-y', 'blossom'][(i + first) % 4]!;
    out += stamp(kind, x, up * band * 0.08, s * (kind === 'blossom' ? 1.2 : 0.98), (i * 47) % 60);
  }
  return out;
}

function frame(l: Layout): string {
  const { w, tin, band, edge, bumper } = l;
  const sideLen = bumper.y - edge;
  let out = '';
  // grounds of the band
  out += `<path d="M0 0H${w}V${bumper.y}H0ZM${edge} ${edge}V${bumper.y}H${w - edge}V${edge}Z" fill="${BLUE}" fill-rule="evenodd"/>`;
  out += `<path d="M${tin + 3} ${tin + 3}H${w - tin - 3}V${bumper.y}M${tin + 3} ${bumper.y}V${tin + 3}" fill="none" stroke="${SKY}" stroke-width="1.6"/>`;
  out += `<g transform="translate(${n(edge + 6)} ${n(tin + band / 2)})">${garland(w - 2 * edge - 12, band, 0)}</g>`;
  out += `<g transform="translate(${n(tin + band / 2)} ${n(edge + 8)}) rotate(90)">${garland(sideLen - 16, band, 2)}</g>`;
  out += `<g transform="translate(${n(w - tin - band / 2)} ${n(edge + 8)}) rotate(90)">${garland(sideLen - 16, band, 0)}</g>`;
  // inner edge: a yellow beading and a row of hanging scallops into the red
  const scallop = (len: number) => {
    const count = Math.max(3, Math.round(len / 17));
    const step = len / count;
    let d = 'M0 0';
    for (let i = 0; i < count; i++) d += `a${n(step / 2)} ${n(step / 2)} 0 0 0 ${n(step)} 0`;
    let dots = '';
    for (let i = 0; i < count; i++) dots += `<circle cx="${n(step * (i + 0.5))}" cy="2.6" r="1.7" fill="${PINK}"/>`;
    return `<path d="${d}Z" fill="${YELLOW}" stroke="${INK}" stroke-width="1.6"/>${dots}`;
  };
  const inner = w - 2 * edge;
  out += `<g transform="translate(${edge} ${edge})">${scallop(inner)}</g>`;
  out += `<g transform="translate(${edge} ${bumper.y}) rotate(-90)">${scallop(sideLen)}</g>`;
  out += `<g transform="translate(${w - edge} ${edge}) rotate(90)">${scallop(sideLen)}</g>`;
  out += `<path d="M${edge} ${bumper.y}V${edge}H${w - edge}V${bumper.y}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
  // corner flowers
  for (const [x, turn] of [[edge - 7, -45], [w - edge + 7, 45]] as const) {
    out += `<circle cx="${n(x)}" cy="${edge - 7}" r="${n(band * 0.62)}" fill="${YELLOW}" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 0; i < 4; i++) out += stamp('leaf', x, edge - 7, band / 22, i * 90);
    out += stamp('lotus', x + (turn < 0 ? 5 : -5), edge + 2, band / 30, turn);
  }
  return out;
}

/** The galvanised edge of the plate, riveted. */
function tinEdge(l: Layout): string {
  const { w, h, tin } = l;
  let out = `<path d="M0 0H${w}V${h}H0ZM${tin} ${tin}V${h - tin}H${w - tin}V${tin}Z" fill="url(#tin)" fill-rule="evenodd"/>`;
  out += `<rect x="${tin}" y="${tin}" width="${w - 2 * tin}" height="${h - 2 * tin}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  const run = (len: number, place: (at: number) => [number, number]) => {
    const count = Math.round(len / 38);
    for (let i = 0; i <= count; i++) out += stamp('rivet', ...place(tin + 6 + ((len - 12 - 2 * tin) * i) / count), 0.92);
  };
  run(w, (x) => [x, tin / 2]);
  run(w, (x) => [x, h - tin / 2]);
  run(h, (y) => [tin / 2, y]);
  run(h, (y) => [w - tin / 2, y]);
  return out;
}

/** Sky: rays and a scalloped sun behind the object. */
function sky(l: Layout): string {
  const { w, floorY, bottle, title } = l;
  const cx = w / 2;
  const cy = bottle.base - bottle.h * 0.5;
  const r = Math.min(w * 0.36, bottle.h * 0.52);
  let out = `<rect width="${w}" height="${l.h}" fill="${RED}"/>`;
  out += rays(cx, cy, l.h, 36, RED_LIGHT);
  out += `<circle cx="${cx}" cy="${n(cy)}" r="${n(r * 1.2)}" fill="${RED_DEEP}"/>`;
  out += rays(cx, cy, r * 1.19, 48, PINK);
  out += scalloped(cx, cy, r, 28, PINK);
  out += `<circle cx="${cx}" cy="${n(cy)}" r="${n(r * 0.9)}" fill="${YELLOW}" stroke="${INK}" stroke-width="1.6"/>`;
  out += `<circle cx="${cx}" cy="${n(cy)}" r="${n(r * 0.82)}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="0 9" stroke-linecap="round"/>`;
  out += `<circle cx="${cx}" cy="${n(cy)}" r="${n(r * 0.74)}" fill="${CREAM}" stroke="${ORANGE}" stroke-width="4"/>`;
  out += `<g opacity=".55">${rays(cx, cy, r * 0.72, 24, '#FFE9A3')}</g>`;
  out += `<circle cx="${cx}" cy="${n(cy)}" r="${n(r * 0.66)}" fill="none" stroke="${PINK_LIGHT}" stroke-width="2.2" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  // two little birds flying in beside the year, a sprig in each beak
  const bs = Math.min(1, title.h / 150) * (w < 340 ? 0.82 : 1);
  for (const side of [1, -1]) {
    const x = side === 1 ? l.edge + 30 * bs : w - l.edge - 30 * bs;
    out += `<g transform="translate(${n(x)} ${n(title.y + title.h * 0.76)}) scale(${n(side * bs)} ${n(bs)})">${bird()}</g>`;
  }
  // far bank: two rounded hills of green
  out += `<path d="M0 ${floorY - 30}Q${w * 0.2} ${floorY - 62} ${w * 0.46} ${floorY - 22}Q${w * 0.76} ${floorY - 66} ${w} ${floorY - 34}V${floorY}H0Z" fill="${GREEN}" stroke="${INK}" stroke-width="2"/>`;
  out += `<path d="M0 ${floorY - 18}Q${w * 0.24} ${floorY - 36} ${w * 0.5} ${floorY - 10}Q${w * 0.78} ${floorY - 40} ${w} ${floorY - 20}V${floorY}H0Z" fill="${LIME}"/>`;
  return out;
}

/** Ground the object stands on, and the lotus pond under it. */
function pond(l: Layout): string {
  const { w, floorY, field, edge } = l;
  const depth = field.y1 - floorY;
  // the ledge is a painted strip wide enough to letter on
  let out = `<rect x="0" y="${floorY - 3}" width="${w}" height="24" fill="${YELLOW}" stroke="${INK}" stroke-width="2"/>`;
  out += `<path d="M0 ${floorY}H${w}M0 ${floorY + 18}H${w}" stroke="${PINK}" stroke-width="2" stroke-dasharray="7 5"/>`;
  out += `<rect x="0" y="${floorY + 21}" width="${w}" height="${depth - 21}" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>`;
  out += `<rect x="0" y="${floorY + 21 + (depth - 21) * 0.55}" width="${w}" height="${(depth - 21) * 0.45}" fill="${BLUE_DEEP}"/>`;
  let waves = '';
  for (let row = 0; row < 3; row++) {
    const y = floorY + 29 + row * ((depth - 30) / 2.6);
    for (let x = edge + (row % 2) * 16; x < w - edge - 12; x += 34) waves += `M${n(x)} ${n(y)}q6 -4 12 0`;
  }
  out += `<path d="${waves}" fill="none" stroke="${SKY}" stroke-width="1.8" stroke-linecap="round"/>`;
  const pad = (x: number, y: number, s: number) =>
    `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><path d="M0 0L18-4C20 6 6 9-6 8C-18 7-22-3-12-6C-2-9 10-8 14-6Z" fill="${GREEN}" stroke="${INK}" stroke-width="1.4"/><path d="M0 0L-12-4M0 0L-10 5M0 0L4 7M0 0L-1-6" stroke="${LIME}" stroke-width="1"/></g>`;
  const s = Math.min(1, depth / 90);
  const low = field.y1 - 8 * s;
  out += pad(edge + 26 * s, low - 3, s) + pad(w - edge - 24 * s, low - 2, s) + pad(edge + 68 * s, low + 2, s * 0.7) + pad(w - edge - 70 * s, low + 1, s * 0.7);
  out += stamp('lotus', edge + 20 * s, low - 3, s) + stamp('lotus', w - edge - 18 * s, low - 2, s * 0.95) + stamp('lotus', edge + 72 * s, low + 1, s * 0.55) + stamp('lotus', w - edge - 72 * s, low, s * 0.6);
  return out;
}

function birds(l: Layout): string {
  const { w, edge, floorY, bottle } = l;
  const room = w / 2 - edge - bottle.h * 0.19;
  const s = Math.min(room / 88, ((floorY - l.field.y0) * 0.86) / 150, 1.35);
  const feet = floorY - 4;
  const bird = peacock();
  return (
    `<g transform="translate(${n(edge - 14)} ${n(feet - 150 * s)}) scale(${n(s)})">${bird}</g>` +
    `<g transform="translate(${n(w - edge + 14)} ${n(feet - 150 * s)}) scale(${-s.toFixed(3)} ${s.toFixed(3)})">${bird}</g>`
  );
}

/** The bumper strip: green enamel between tin beads, where the world counter will go. */
function bumper(l: Layout): string {
  const { w, h, tin } = l;
  const { y } = l.bumper;
  const hh = h - tin - y;
  let out = `<rect x="${tin}" y="${y}" width="${w - 2 * tin}" height="${hh}" fill="${GREEN}" stroke="${INK}" stroke-width="2.4"/>`;
  out += `<rect x="${tin}" y="${y}" width="${w - 2 * tin}" height="9" fill="${YELLOW}" stroke="${INK}" stroke-width="1.6"/>`;
  for (let x = tin + 8; x < w - tin - 4; x += 16) out += `<path d="M${x} ${y + 1.5}l4 3-4 3-4-3z" fill="${RED}"/>`;
  out += `<rect x="${tin}" y="${h - tin - 9}" width="${w - 2 * tin}" height="9" fill="${GREEN_DEEP}"/>`;
  let teeth = '';
  for (let x = tin + 3; x < w - tin - 8; x += 11) teeth += `M${x} ${h - tin - 1}l5-7 5 7z`;
  out += `<path d="${teeth}" fill="${PINK_LIGHT}"/>`;
  // the slogan plate
  const px = 74;
  const top = y + 13;
  const ph = hh - 24;
  const pw = w - 2 * px;
  out += `<path d="M${px} ${top + 7}q7 0 7-7H${px + pw - 7}q0 7 7 7V${top + ph - 7}q-7 0-7 7H${px + 7}q0-7-7-7Z" fill="${CREAM}" stroke="${INK}" stroke-width="2.4"/>`;
  out += `<path d="M${px + 5} ${top + 8}q5-1 5-4H${px + pw - 10}q0 3 5 4V${top + ph - 8}q-5 1-5 4H${px + 10}q0-3-5-4Z" fill="none" stroke="${PINK_DEEP}" stroke-width="1.4"/>`;
  return out;
}

/** `strip` off leaves out the bumper, for pictures that have none. */
export function backdrop(l: Layout, strip = true): string {
  const tinShine =
    `<linearGradient id="tin" x1="0" y1="0" x2="1" y2="1">` +
    ['#EDF1F7', '#9AA3B8', '#F6F8FC', '#8B93A8', '#DDE2EC'].map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join('') +
    `</linearGradient>`;
  return `<defs>${motifDefs()}${tinShine}</defs>` + sky(l) + birds(l) + pond(l) + frame(l) + (strip ? bumper(l) : '') + tinEdge(l);
}
