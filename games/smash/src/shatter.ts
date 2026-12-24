/**
 * Breaks a silhouette the way glass breaks: cracks run out from where it was struck and rings
 * cross them. The pieces are cut from one mesh, so together they are the whole shape.
 */
import { area, centroid, clipConvex, clipLeft, signedArea, type Pt } from './geom';

export interface Piece {
  /** the convex region of the crack mesh this piece was cut by */
  region: Pt[];
  points: Pt[];
  area: number;
}

/** Below this (in bottle units squared) a piece is a crumb rather than a shard. */
export const SHARD_AREA = 45;
export const MIN_SHARDS = 25;
export const MAX_SHARDS = 45;

export function shatter(shape: Pt[], hit: Pt, wanted: number, rand: () => number, least = MIN_SHARDS): Piece[] {
  const target = Math.max(least, Math.min(MAX_SHARDS, Math.round(wanted)));
  const pieces: Piece[] = [];
  const add = (region: Pt[]) => {
    const points = clipConvex(shape, region);
    const size = points.length > 2 ? area(points) : 0;
    if (size > 1e-6) pieces.push({ region, points, area: size });
  };

  const rays = 9;
  const turn = rand() * Math.PI * 2;
  const angles = Array.from({ length: rays }, (_, i) => turn + ((i + (rand() - 0.5) * 0.6) / rays) * Math.PI * 2);
  const mesh = angles.map((a) =>
    [0, 30 * (0.65 + rand() * 0.7), 92 * (0.7 + rand() * 0.6), 900].map((r) => ({
      x: hit.x + Math.cos(a) * r,
      y: hit.y + Math.sin(a) * r,
    })),
  );
  const same = (a: Pt[], b: Pt[]) => signedArea(a) * signedArea(b) > 0;
  for (let i = 0; i < rays; i++) {
    const near = mesh[i]!;
    const far = mesh[(i + 1) % rays]!;
    add([near[0]!, near[1]!, far[1]!]);
    for (let k = 1; k < 3; k++) {
      const [a, b, c, d] = [near[k]!, near[k + 1]!, far[k + 1]!, far[k]!];
      // split across whichever diagonal lies inside the four corners
      let halves = [[a, b, c], [a, c, d]] as [Pt[], Pt[]];
      if (!same(halves[0], halves[1])) halves = [[a, b, d], [b, c, d]];
      // some panes stay whole, so shard shapes vary
      const corner = [a, b, c, d];
      const convex = corner.every((q, j) => same([q, corner[(j + 1) % 4]!, corner[(j + 2) % 4]!], halves[0]));
      if (convex && rand() < 0.45) add(corner);
      else halves.forEach(add);
    }
  }

  // break the biggest again until there are enough
  const shards = () => pieces.filter((q) => q.area >= SHARD_AREA).length;
  for (let guard = 0; guard < 80 && shards() < target; guard++) {
    let big = 0;
    for (let i = 1; i < pieces.length; i++) if (pieces[i]!.area > pieces[big]!.area) big = i;
    const [piece] = pieces.splice(big, 1);
    const { points, region } = piece!;
    const mid = centroid(points);
    // cut across the longest reach of the piece
    let reach = points[0]!;
    for (const q of points) if (Math.hypot(q.x - mid.x, q.y - mid.y) > Math.hypot(reach.x - mid.x, reach.y - mid.y)) reach = q;
    const across = Math.atan2(reach.y - mid.y, reach.x - mid.x) + Math.PI / 2 + (rand() - 0.5) * 0.9;
    const to = { x: mid.x + Math.cos(across), y: mid.y + Math.sin(across) };
    add(clipLeft(region, mid, to));
    add(clipLeft(region, to, mid));
  }
  return pieces;
}
