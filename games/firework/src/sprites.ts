/** Each layer of each shell is printed once off screen; the sky only moves the prints about. */
import { inkColor, inkCount } from './colour';
import { markBlocks } from './plate';
import { makeCanvas, printBlocks } from './print';
import { design } from './shells/designs';
import type { ShellKey } from './strings';

/** All layers together: once a shell is fully open it is one print, drawn once a frame. */
export const WHOLE = -1;

/** Half the sprite's side, in shell radii: room for willow tips and lantern tassels. */
export const SPRITE_HALF = 1.2;

const cache = new Map<string, HTMLCanvasElement>();

export function sprite(key: ShellKey, layer: number, radius: number, travel: number, bleed: number): HTMLCanvasElement {
  const id = `${key}|${layer}|${radius}|${inkCount(travel)}`;
  let canvas = cache.get(id);
  if (!canvas) {
    canvas = makeCanvas(radius * SPRITE_HALF * 2, radius * SPRITE_HALF * 2);
    const marks = design(key).marks.filter((m) => layer === WHOLE || m.layer === layer);
    const c = canvas.width / 2;
    printBlocks(
      canvas.getContext('2d')!,
      markBlocks(marks, c, c, radius, (ink) => inkColor(ink, travel)),
      { multiply: false, bleed, grain: 0.85 },
    );
    cache.set(id, canvas);
  }
  return canvas;
}

export const clearSprites = (): void => cache.clear();
