/**
 * The share picture, 1080x1920, painted on the phone from the same art as the game: the thing
 * caught as it flies apart, the words still readable across the pieces, and in big lettering above.
 * Loaded only after a smash.
 */
import { siteAddress } from '../../../shared/site';
import type { Lang } from '../../../shared/i18n';
import { backdrop } from './art/backdrop';
import { BLUE, BLUE_DEEP, CREAM, INK, ORANGE, PINK, RED, SKY, YELLOW } from './art/palette';
import { centroid, type Pt } from './geom';
import { layout, type Layout } from './layout';
import { OBJECTS } from './objects';
import type { Part } from './objects/types';
import { cutPart, type Shot } from './stage';
import { strings } from './strings';
import { letter } from './words';

export interface CardWords {
  lang: Lang;
  font: string;
  /** "1,204 traffic jams", or nothing */
  count: string;
}

const W = 360;
const H = 640;
const SCALE = 3;

/** The painted panel, as a picture: the same SVG the page shows, at any shape. */
export async function panel(l: Layout, scale: number, strip = true): Promise<HTMLImageElement> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${l.w * scale}" height="${l.h * scale}" viewBox="0 0 ${l.w} ${l.h}">${backdrop(l, strip)}</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function star(g: CanvasRenderingContext2D, at: Pt, r: number, spikes: number, color: string): void {
  g.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 + 0.2;
    const reach = i % 2 ? r * 0.6 : r * (i % 4 ? 0.84 : 1);
    g.lineTo(at.x + Math.cos(a) * reach, at.y + Math.sin(a) * reach);
  }
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.stroke();
}

/** Where a piece hangs in the frozen explosion: a little way out from where it was. */
function thrown(part: Part, c: Pt, hit: Pt, mid: Pt, tall: number, i: number): { at: Pt; turn: number } {
  const onTop = part.paint && (part.fling ?? 1) < 1;
  if (part.paint && !onTop) {
    // loose things are flung well clear, so they never hide the words
    let dx = c.x - mid.x;
    let dy = c.y - mid.y;
    if (Math.hypot(dx, dy) < 40) {
      dx = Math.cos(i * 2.4);
      dy = Math.sin(i * 2.4);
    }
    const far = Math.hypot(dx, dy);
    const reach = Math.max(far * 1.18, tall * (0.5 + (i % 3) * 0.04));
    return { at: { x: mid.x + (dx / far) * reach, y: mid.y + (dy / far) * reach * 0.92 }, turn: Math.sin(i * 7) * 0.7 };
  }
  const spread = onTop ? 0.03 : 0.045;
  return {
    at: { x: c.x + (c.x - hit.x) * spread * 0.6 + (c.x - mid.x) * spread * 0.6, y: c.y + (c.y - hit.y) * spread * 0.6 + (c.y - mid.y) * spread * 0.4 },
    turn: Math.sin(i * 5.3) * (onTop ? 0.02 : 0.03),
  };
}

export async function paintCard(shot: Shot, words: CardWords): Promise<HTMLCanvasElement> {
  const t = strings[words.lang];
  const said = shot.label.words || shot.label.year;
  const everything = `${said}${t.cardTop}${t.cardInvite}${t.cardYear}${words.count}`;
  await Promise.all(
    [`40px ${words.font}`, "700 20px 'Baloo Da 2'"].map((face) => document.fonts.load(face, everything).catch(() => [])),
  );

  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const g = canvas.getContext('2d')!;
  g.drawImage(await panel(layout(W, H), SCALE), 0, 0);
  g.scale(SCALE, SCALE);
  g.lineJoin = g.lineCap = 'round';
  const l = layout(W, H);

  const object = OBJECTS[shot.kind];
  // the thing hangs between the headline and the ledge
  const room = { top: 208, bottom: l.floorY + 26 };
  const centre = { x: W / 2, y: (room.top + room.bottom) / 2 };
  const unit = Math.min((room.bottom - room.top - 16) / object.tall, 272 / (2 * object.half));
  const top = centre.y - (object.tall * unit) / 2;
  // a burst behind, and a calm dark heart to it so that every piece stands clear
  star(g, centre, 186, 17, YELLOW);
  star(g, centre, 162, 15, ORANGE);
  g.beginPath();
  g.arc(centre.x, centre.y, 126, 0, Math.PI * 2);
  g.fillStyle = BLUE_DEEP;
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.stroke();
  g.beginPath();
  g.arc(centre.x, centre.y, 117, 0, Math.PI * 2);
  g.strokeStyle = CREAM;
  g.setLineDash([0, 11]);
  g.lineWidth = 3.5;
  g.stroke();
  g.setLineDash([]);

  const art = object.paint(unit * SCALE, shot.label);
  const mid = { x: 0, y: object.tall / 2 };
  const rank = (p: Part) => (p.paint ? ((p.fling ?? 1) < 1 ? 2 : 0) : 1);
  shot.parts
    .map((part, i) => ({ part, i }))
    .sort((a, b) => rank(a.part) - rank(b.part))
    .forEach(({ part, i }) => {
      const c = centroid(part.points);
      const sprite = cutPart(object, art, part, c, unit * SCALE, 0.42);
      const { at, turn } = thrown(part, c, shot.hit, mid, object.tall, i);
      // everything stays on the panel
      const x = Math.max(44, Math.min(W - 44, W / 2 + at.x * unit));
      const y = Math.max(room.top, Math.min(room.bottom, top + at.y * unit));
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      g.drawImage(sprite.canvas, -sprite.ox * unit, -sprite.oy * unit, sprite.canvas.width / SCALE, sprite.canvas.height / SCALE);
      g.restore();
    });

  // crumbs caught in the air
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996;
    const far = 112 + ((i * 37) % 62);
    const x = W / 2 + Math.cos(a) * far * 0.95;
    const y = centre.y + Math.sin(a) * far;
    const r = 2 + (i % 4);
    g.fillStyle = object.crumbs[i % object.crumbs.length]!;
    g.strokeStyle = INK;
    g.lineWidth = 0.8;
    g.beginPath();
    for (let k = 0; k < 3; k++) g.lineTo(x + Math.cos(a * 3 + k * 2.1) * r * (k ? 1 : 2), y + Math.sin(a * 3 + k * 2.1) * r * (k ? 1 : 2));
    g.closePath();
    g.fill();
    g.stroke();
  }

  // the headline
  letter(g, t.cardTop, { x: 46, y: 38, w: 268, h: 52 }, { font: words.font, top: CREAM, bottom: SKY });
  letter(g, said, { x: 40, y: 88, w: 280, h: 112 }, { font: words.font, top: YELLOW, bottom: ORANGE });

  // the count on the pond, then the question on the bumper
  const plate = (x: number, y: number, w: number, h: number, color: string) => {
    g.beginPath();
    g.roundRect(x + 3, y + 3, w, h, 12);
    g.fillStyle = INK;
    g.fill();
    g.beginPath();
    g.roundRect(x, y, w, h, 12);
    g.fillStyle = color;
    g.fill();
    g.lineWidth = 2.4;
    g.strokeStyle = INK;
    g.stroke();
  };
  const plain = (text: string, box: { x: number; y: number; w: number; h: number }, size: number, color: string) => {
    g.font = `700 ${size}px 'Baloo Da 2'`;
    const wide = g.measureText(text).width;
    if (wide > box.w) g.font = `700 ${(size * box.w) / wide}px 'Baloo Da 2'`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(text, box.x + box.w / 2, box.y + box.h / 2 + 1);
  };
  const pondTop = l.floorY + 30;
  plate(44, pondTop, W - 88, 34, CREAM);
  plain(words.count || t.cardYear, { x: 52, y: pondTop, w: W - 104, h: 34 }, 18, INK);

  const bumper = l.bumper;
  const address = siteAddress('/smash');
  g.beginPath();
  g.roundRect(20, bumper.y + 13, W - 40, H - bumper.y - 26, 8);
  g.fillStyle = CREAM;
  g.fill();
  g.strokeStyle = PINK;
  g.lineWidth = 3;
  g.stroke();
  const tall = H - bumper.y - 26;
  letter(g, t.cardInvite, { x: 28, y: bumper.y + 13, w: W - 56, h: address ? tall * 0.62 : tall }, { font: words.font, top: RED, bottom: BLUE, keyline: CREAM, ink: INK, lines: 1 });
  if (address) plain(address, { x: 28, y: bumper.y + 13 + tall * 0.6, w: W - 56, h: tall * 0.4 }, 16, INK);
  return canvas;
}

export async function makeCard(shot: Shot, words: CardWords): Promise<File> {
  const canvas = await paintCard(shot, words);
  const jpeg = (quality: number) =>
    new Promise<Blob>((done, fail) =>
      canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('no picture'))), 'image/jpeg', quality),
    );
  let blob = await jpeg(0.9);
  if (blob.size > 1_000_000) blob = await jpeg(0.8);
  return new File([blob], 'smash-2026.jpg', { type: 'image/jpeg' });
}
