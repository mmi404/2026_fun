/** The flowers, leaves and birds of the panel, drawn once around (0,0) and stamped with <use>. */
import { BLUE, BLUE_DEEP, CREAM, GREEN, INK, LIME, ORANGE, PINK, PINK_DEEP, PINK_LIGHT, RED, RED_DEEP, SKY, YELLOW } from './palette';

const ink = (width: number) => `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;

/** An open rose, radius about 12. */
function rose(id: string, mid: string, deep: string, light: string): string {
  const petal = 'M0 0C-9-2-10-11-3-12Q0-14 3-12C10-11 9-2 0 0Z';
  let out = `<g id="${id}">`;
  for (let i = 0; i < 5; i++) out += `<path transform="rotate(${i * 72})" d="${petal}" fill="${mid}" ${ink(1.2)}/>`;
  for (let i = 0; i < 5; i++) out += `<g transform="rotate(${i * 72})">${line('M-5-9.5Q0-12.5 5-9.5', light, 1.6)}</g>`;
  return (
    out +
    `<circle r="6.2" fill="${deep}" ${ink(1)}/>` +
    line('M-3.6 1.5C-5-4 3-6 4-1C4.6 3-1 4-1.6 1C-2-1.6 1-2 1.4-.4', light, 1.3) +
    line('M-4.4 3.4Q0 6.4 4.4 3.4', mid, 1.2) +
    `</g>`
  );
}

export function motifDefs(): string {
  // a leaf of length 18 pointing right, lit on its upper half
  const leaf =
    `<g id="leaf"><path d="M0 0C4-7 13-8 19 0C13 8 4 7 0 0Z" fill="${GREEN}" ${ink(1.1)}/>` +
    `<path d="M1 0C5-5.6 12-6.4 17.6 0Z" fill="${LIME}"/>` +
    line('M2 0H15', INK, 0.8) +
    line('M7 .5l3 3M11 .5l2.5 2.5M7-.5l3-3', CREAM, 0.7) +
    `</g>`;

  // lotus seen from the side, about 44 x 30, base at (0,0)
  const petal = (angle: number, len: number, wide: number, fill: string, tip: string) =>
    `<g transform="rotate(${angle})"><path d="M0 0C${-wide}-${len * 0.3} ${-wide * 0.8}-${len * 0.75} 0-${len}C${wide * 0.8}-${len * 0.75} ${wide}-${len * 0.3} 0 0Z" fill="${fill}" ${ink(1.2)}/>` +
    `<path d="M0-${len - 1.5}C${wide * 0.45}-${len * 0.75} ${wide * 0.55}-${len * 0.55} ${wide * 0.3}-${len * 0.42}Q0-${len * 0.62} ${-wide * 0.3}-${len * 0.42}C${-wide * 0.55}-${len * 0.55} ${-wide * 0.45}-${len * 0.75} 0-${len - 1.5}Z" fill="${tip}"/>` +
    line(`M0-4V-${len * 0.5}`, PINK_DEEP, 0.9) +
    `</g>`;
  const lotus =
    `<g id="lotus">` +
    petal(-78, 22, 8, PINK_DEEP, PINK) +
    petal(78, 22, 8, PINK_DEEP, PINK) +
    petal(-48, 26, 10, PINK, PINK_LIGHT) +
    petal(48, 26, 10, PINK, PINK_LIGHT) +
    petal(-20, 29, 10, PINK_LIGHT, CREAM) +
    petal(20, 29, 10, PINK_LIGHT, CREAM) +
    petal(0, 24, 10, PINK, PINK_LIGHT) +
    `<path d="M-13-1Q0 9 13-1Q0 4-13-1Z" fill="${YELLOW}" ${ink(1.1)}/>` +
    `</g>`;

  // a flat eight-petal blossom, radius 8
  let blossom = `<g id="blossom">`;
  for (let i = 0; i < 8; i++) {
    blossom += `<ellipse transform="rotate(${i * 45})" cx="0" cy="-5" rx="2.7" ry="4" fill="${YELLOW}" ${ink(0.9)}/>`;
  }
  blossom += `<circle r="3" fill="${RED}" ${ink(0.9)}/><circle cx="-1" cy="-1" r="1" fill="${CREAM}"/></g>`;

  const rivet =
    `<g id="rivet"><circle r="2.7" fill="#8C95A8" stroke="${INK}" stroke-width=".8"/>` +
    `<circle cx="-.7" cy="-.8" r="1.1" fill="#fff"/></g>`;

  // a feather eye of the peacock's train, pointing down
  const eye =
    `<g id="eye"><path d="M0-12C7-7 9 3 0 11C-9 3-7-7 0-12Z" fill="${GREEN}" ${ink(1)}/>` +
    `<ellipse cy="1" rx="5.2" ry="6.6" fill="${YELLOW}"/><ellipse cy="2" rx="3.8" ry="4.8" fill="${SKY}"/>` +
    `<path d="M0-1C4-1 4 6 0 6C-4 6-4-1 0-1Z" fill="${BLUE_DEEP}"/><circle cx="-1.2" cy="1" r="1.1" fill="#fff"/></g>`;

  return (
    leaf +
    lotus +
    blossom +
    rivet +
    eye +
    rose('rose', PINK, PINK_DEEP, PINK_LIGHT) +
    rose('rose-y', YELLOW, ORANGE, CREAM) +
    rose('rose-r', RED, RED_DEEP, '#FF8A6B')
  );
}

export const stamp = (id: string, x: number, y: number, scale = 1, turn = 0) =>
  `<use href="#${id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${scale.toFixed(3)})"/>`;

/** A small bird in flight to the right, centred on (0,0). */
export function bird(): string {
  return (
    `<path d="M-14 4L-30 -2L-25 6L-31 13L-13 10Z" fill="${BLUE}" ${ink(1.6)}/>` +
    `<path d="M-16 6C-10-6 6-6 14-6C18-13 28-9 25-2C22 10 6 16-4 14C-10 13-15 10-16 6Z" fill="${YELLOW}" ${ink(1.8)}/>` +
    `<path d="M-13 9C-4 14 10 12 20 3C16 14 0 18-13 9Z" fill="${ORANGE}"/>` +
    `<path d="M-6 0C-10-14-2-22 4-24C4-18 10-14 8-4C4 4-2 4-6 0Z" fill="${GREEN}" ${ink(1.6)}/>` +
    line('M-2-3Q-5-12 1-18M3-3Q1-9 4-14', LIME, 1.3) +
    `<circle cx="19" cy="-6" r="1.8" fill="${INK}"/><path d="M26-6L33-3L26-1Z" fill="${RED}" ${ink(1)}/>` +
    line('M31-2q4 8-1 15', INK, 1.4) +
    stamp('leaf', 31, 4, 0.55, 10) +
    stamp('blossom', 30, 14, 0.75)
  );
}

/**
 * A peacock standing and facing right, in a box 120 wide with its feet at (70,150);
 * the train trails down behind it past the ground line.
 */
export function peacock(): string {
  // the raised fan behind: feathers spread from the rump, each with its eye
  let out = '';
  const fan: [number, number][] = [[-178, 62], [-160, 70], [-142, 76], [-124, 78], [-106, 74], [-88, 62]];
  for (const [angle, len] of fan) {
    const a = (angle * Math.PI) / 180;
    const x = 66 + Math.cos(a) * len;
    const y = 104 + Math.sin(a) * len;
    const feather = `M66 104Q${(66 + x) / 2 - Math.sin(a) * 14} ${(104 + y) / 2 + Math.cos(a) * 14} ${x} ${y}Q${(66 + x) / 2 + Math.sin(a) * 14} ${(104 + y) / 2 - Math.cos(a) * 14} 66 104Z`;
    out += `<path d="${feather}" fill="${GREEN}" ${ink(1.6)}/>` + line(`M66 104L${x} ${y}`, LIME, 1.3);
  }
  for (const [angle, len] of fan) {
    const a = (angle * Math.PI) / 180;
    out += stamp('eye', 66 + Math.cos(a) * len, 104 + Math.sin(a) * len, 1.05, angle - 90);
  }
  // the train: a long sweeping fan of barred feathers
  out += `<path d="M62 92C34 96 8 132 2 196C14 205 40 204 52 190C50 160 62 128 80 112Z" fill="${BLUE}" ${ink(2)}/>`;
  out += `<path d="M62 98C38 106 18 140 12 194C24 197 36 195 42 188C40 156 54 122 74 108Z" fill="${GREEN}"/>`;
  for (const d of ['M66 100C40 118 24 148 20 188', 'M72 108C52 128 40 154 36 190', 'M60 96C32 108 14 140 8 180', 'M76 112C62 132 50 158 48 184']) {
    out += line(d, LIME, 1.4);
  }
  const eyes: [number, number, number, number][] = [
    [19, 183, 1, 14], [37, 181, 0.95, 4], [13, 160, 0.85, 26], [31, 156, 0.95, 24],
    [45, 160, 0.75, 10], [28, 132, 0.8, 40], [46, 134, 0.75, 30], [46, 110, 0.62, 52],
  ];
  for (const [x, y, s, turn] of eyes) out += stamp('eye', x, y, s, turn);
  // legs
  out += line('M68 128l-3 21h-8M65 149h8M80 128l3 21h-7M83 149h9', INK, 4.6);
  out += line('M68 128l-3 21h-8M65 149h8M80 128l3 21h-7M83 149h9', ORANGE, 2.2);
  // body and neck in one stroke of the brush
  const body =
    'M52 98C52 82 66 76 78 78C86 68 76 56 78 42C79 30 88 23 97 26C106 29 107 40 101 44C92 47 90 52 95 64C101 76 106 88 102 104C97 124 80 134 66 128C55 122 51 112 52 98Z';
  out += `<path d="${body}" fill="${BLUE}" ${ink(2.2)}/>`;
  out += `<path d="M78 42C79 30 88 23 97 26C88 30 84 38 86 52C88 66 98 72 98 90C98 108 86 124 66 128C80 134 97 124 102 104C106 88 101 76 95 64C90 52 92 47 101 44C91 50 78 50 78 42Z" fill="${BLUE_DEEP}"/>`;
  out += line('M82 40C81 52 89 62 86 76', SKY, 3.4) + line('M84 33Q87 28 93 28', SKY, 2);
  out += line('M97 70q4 5 0 8M94 79q5 5 1 9', SKY, 1.4);
  // wing: three rows of scalloped feathers
  out += `<path d="M58 96C66 84 90 86 94 98C90 116 70 124 46 116C54 112 55 104 58 96Z" fill="${PINK}" ${ink(1.8)}/>`;
  out += `<path d="M59 104C70 98 82 98 92 101C86 114 70 120 48 116Z" fill="${YELLOW}" ${ink(1.2)}/>`;
  out += `<path d="M56 111C66 109 76 108 86 109C76 119 62 121 48 116Z" fill="${GREEN}" ${ink(1.2)}/>`;
  out += line('M64 95q5 4 10 0q5 4 10 0q3 3 6 1', CREAM, 1.3) + line('M66 105l-8 7M74 104l-8 9M82 104l-8 8', ORANGE, 1.3);
  // head: white eye patch, eye, beak and crest
  out += `<path d="M90 33C94 29 101 31 102 35C98 40 92 38 90 33Z" fill="#fff" ${ink(0.8)}/><circle cx="96.5" cy="34" r="2.2" fill="${INK}"/><circle cx="96" cy="33.3" r=".7" fill="#fff"/>`;
  out += `<path d="M103 33L116 39L102 42Q105 37 103 33Z" fill="${YELLOW}" ${ink(1.4)}/>`;
  for (const [x, y] of [[78, 10], [89, 5], [100, 8]] as const) {
    out += line(`M92 26Q${(92 + x) / 2} ${y + 4} ${x} ${y}`, INK, 1.4);
    out += `<circle cx="${x}" cy="${y}" r="3.6" fill="${SKY}" ${ink(1.2)}/><circle cx="${x}" cy="${y}" r="1.3" fill="${YELLOW}"/>`;
  }
  return out;
}
