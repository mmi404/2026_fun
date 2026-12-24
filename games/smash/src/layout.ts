/** Where everything sits on the panel, in CSS pixels. The drawing, the DOM and the physics share it. */
export interface Layout {
  w: number;
  h: number;
  /** riveted tin edge */
  tin: number;
  /** painted flower band on top and sides */
  band: number;
  /** tin + band: the red field starts here */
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
  const tin = 6;
  const band = w < 340 ? 21 : 27;
  const edge = tin + band;
  const title = { y: edge + 4, h: short ? 108 : Math.min(172, Math.round(h * 0.21)) };
  const bumperH = short ? 70 : 88;
  const bumper = { y: h - bumperH, h: bumperH };
  const field = { x0: edge, x1: w - edge, y0: title.y + title.h, y1: bumper.y };
  const floorY = field.y1 - (short ? 74 : 98);
  const board = { y: field.y0 + 1, h: 40 };
  const bottleH = Math.round(Math.min(floorY - board.y - board.h - 2, w, 380));
  return { w, h, tin, band, edge, title, field, floorY, bumper, board, bottle: { cx: w / 2, base: floorY, h: bottleH } };
}
