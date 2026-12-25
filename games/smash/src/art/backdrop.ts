/** The scene behind everything: a plain wall, one sun, the ledge and the base. No borders or patterns (DESIGN.md, "Focus rule"). */
import type { Layout } from '../layout';
import { BLUE, CREAM, RED, YELLOW } from './palette';

const n = (v: number) => v.toFixed(1);

/** Pictures made from the scene may leave out the plate at the foot or the sun. */
export function backdrop(l: Layout, { strip = true, sun = true } = {}): string {
  const { w, h, floorY, bottle, bumper } = l;
  const r = Math.min(w / 2 - 14, bottle.h * 0.5);
  let out = `<rect width="${w}" height="${h}" fill="${RED}"/>`;
  if (sun) out += `<circle cx="${n(w / 2)}" cy="${n(floorY - r * 0.94)}" r="${n(r)}" fill="${CREAM}"/>`;
  // the ledge is wide enough to letter on
  out += `<rect y="${floorY - 3}" width="${w}" height="24" fill="${YELLOW}"/>`;
  out += `<rect y="${floorY + 21}" width="${w}" height="${h - floorY - 21}" fill="${BLUE}"/>`;
  // the plate the count is lettered on
  if (strip) out += `<rect x="74" y="${bumper.y + 13}" width="${w - 148}" height="${bumper.h - 30}" rx="10" fill="${CREAM}"/>`;
  return out;
}
