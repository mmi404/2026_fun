/** Turns the pieces of a broken bottle into flying bodies: thrown away from the blow. */
import type { Pt } from './geom';
import { makeBody, type Body } from './physics';
import type { Piece } from './shatter';

export function burst(
  pieces: Piece[],
  /** bottle units to world */
  place: (p: Pt) => Pt,
  hit: Pt,
  /** 0..1 */
  power: number,
  rand: () => number,
  gentle = false,
): Body[] {
  const from = place(hit);
  return pieces.map((piece) => {
    const body = makeBody(piece.points.map(place));
    if (gentle) {
      body.vx = (body.x - from.x) * 0.5 + (rand() - 0.5) * 30;
      body.spin = (rand() - 0.5) * 1.5;
      return body;
    }
    const dx = body.x - from.x;
    const dy = body.y - from.y;
    const far = Math.hypot(dx, dy) || 1;
    // near the blow flies hardest, and small bits fly faster than big ones
    const light = Math.min(1.5, Math.max(0.65, Math.sqrt(900 / body.mass)));
    const speed = (130 + 300 * rand()) * (0.55 + power * 0.85) * light * (1.25 - Math.min(0.6, far / 300));
    body.vx = (dx / far) * speed * 0.72 + (rand() - 0.5) * 70;
    body.vy = (dy / far) * speed * 0.8 - (80 + 270 * power) * (0.3 + rand() * 0.9);
    body.spin = (rand() - 0.5) * (8 + 14 * power) * light;
    // some come to rest propped up, so the heap has some height
    body.tilt = (rand() - 0.5) * 0.7;
    return body;
  });
}
