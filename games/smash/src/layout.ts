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
  bottle: { cx: number; base: number; h: number };
}

export function layout(w: number, h: number): Layout {
  const short = h < 640;
  const tin = 6;
  const band = w < 340 ? 21 : 27;
  const edge = tin + band;
  const title = { y: edge + 4, h: short ? 118 : Math.min(172, Math.round(h * 0.22)) };
  const bumperH = short ? 62 : 80;
  const bumper = { y: h - bumperH, h: bumperH };
  const field = { x0: edge, x1: w - edge, y0: title.y + title.h, y1: bumper.y };
  const floorY = field.y1 - (short ? 58 : 76);
  const bottleH = Math.round(Math.min((floorY - field.y0) * 0.9, w * 0.92, 380));
  return { w, h, tin, band, edge, title, field, floorY, bumper, bottle: { cx: w / 2, base: floorY, h: bottleH } };
}
