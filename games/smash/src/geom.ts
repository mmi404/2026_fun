/** Flat polygon arithmetic for breaking the bottle. */
export interface Pt {
  x: number;
  y: number;
}

/** Signed area (shoelace). */
export function signedArea(poly: Pt[]): number {
  let sum = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    sum += a.x * b.y - b.x * a.y;
  }
  return sum / 2;
}

export const area = (poly: Pt[]) => Math.abs(signedArea(poly));

export function centroid(poly: Pt[]): Pt {
  const total = signedArea(poly);
  if (Math.abs(total) < 1e-9) return { ...poly[0]! };
  let x = 0;
  let y = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const cross = a.x * b.y - b.x * a.y;
    x += (a.x + b.x) * cross;
    y += (a.y + b.y) * cross;
  }
  return { x: x / (6 * total), y: y / (6 * total) };
}

/** Keeps the part of the polygon on the left of the line a to b. */
export function clipLeft(poly: Pt[], a: Pt, b: Pt): Pt[] {
  const side = (p: Pt) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    const sp = side(p);
    const sq = side(q);
    if (sp >= 0) out.push(p);
    if (sp >= 0 !== sq >= 0) {
      const t = sp / (sp - sq);
      out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
    }
  }
  return out;
}

/** The part of any simple polygon that lies inside a convex one. */
export function clipConvex(subject: Pt[], convex: Pt[]): Pt[] {
  const turned = signedArea(convex) < 0 ? [...convex].reverse() : convex;
  let out = subject;
  for (let i = 0; i < turned.length && out.length; i++) out = clipLeft(out, turned[i]!, turned[(i + 1) % turned.length]!);
  return out;
}

export function inside(p: Pt, poly: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}
