/** Where everything sits on the panel, in CSS pixels. The drawing, the DOM and the physics share it. */
export interface Layout {
  w: number;
  h: number;
  /** room left free at the sides */
  edge: number;
  title: { y: number; h: number };
  field: { x0: number; x1: number; y0: number; y1: number };
  /** the ground the object stands on */
  floorY: number;
  bumper: { y: number; h: number };
  /** where the object stands and the height it may take */
  bottle: { cx: number; base: number; h: number };
  /** the signboard for the player's words, at the top of the field */
  board: { y: number; h: number };
}

export function layout(w: number, h: number): Layout {
  const short = h < 640;
  const edge = 10;
  const title = { y: 14, h: short ? 96 : Math.min(150, Math.round(h * 0.175)) };
  const bumperH = short ? 70 : 88;
  const bumper = { y: h - bumperH, h: bumperH };
  const field = { x0: edge, x1: w - edge, y0: title.y + title.h, y1: bumper.y };
  const floorY = field.y1 - (short ? 74 : 98);
  const board = { y: field.y0 + 1, h: 40 };
  const bottleH = Math.round(Math.min(floorY - board.y - board.h - 2, w, 400));
  return { w, h, edge, title, field, floorY, bumper, board, bottle: { cx: w / 2, base: floorY, h: bottleH } };
}
