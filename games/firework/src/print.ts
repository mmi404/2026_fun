/** Makes flat polygons look block-printed: one ink at a time, grainy, bleeding a little at the edge. */
import { seededRandom } from '../../../shared/random';

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(w));
  canvas.height = Math.max(1, Math.ceil(h));
  return canvas;
}

let grain: HTMLCanvasElement | undefined;

/** Speckles where the ink did not take, and faint streaks from the grain of the block. */
function grainTile(): HTMLCanvasElement {
  if (grain) return grain;
  const size = 160;
  const tile = makeCanvas(size, size);
  const ctx = tile.getContext('2d')!;
  const image = ctx.createImageData(size, size);
  const rand = seededRandom(1883);
  const streak = Array.from({ length: size }, () => rand());
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let a = rand() * 0.16;
      if (rand() < 0.05) a = 0.3 + rand() * 0.5;
      a += Math.max(0, streak[(y + Math.round(Math.sin(x / 25) * 3) + size) % size]! - 0.72) * 0.55;
      image.data[(y * size + x) * 4 + 3] = Math.round(Math.min(1, a) * 255);
    }
  }
  ctx.putImageData(image, 0, 0);
  return (grain = tile);
}

/** Rubs the grain out of whatever is on this canvas. */
export function addGrain(ctx: CanvasRenderingContext2D, strength = 1): void {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = strength;
  ctx.fillStyle = ctx.createPattern(grainTile(), 'repeat')!;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

export interface Block {
  color: string;
  /** Draw with fill or stroke in the current style. Coordinates are canvas pixels. */
  draw(ctx: CanvasRenderingContext2D): void;
}

export interface PrintOptions {
  /** Overprinting: on paper inks darken each other; on the night sky they sit on top. */
  multiply: boolean;
  /** Radius of the soft bleed, in pixels. */
  bleed: number;
  grain?: number;
}

export function printBlocks(target: CanvasRenderingContext2D, blocks: Block[], options: PrintOptions): void {
  const { width, height } = target.canvas;
  const layer = makeCanvas(width, height);
  const ctx = layer.getContext('2d')!;
  for (const block of blocks) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = ctx.strokeStyle = block.color;
    block.draw(ctx);
    addGrain(ctx, options.grain ?? 1);
    target.save();
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.globalCompositeOperation = options.multiply ? 'multiply' : 'source-over';
    target.shadowColor = block.color;
    target.shadowBlur = options.bleed;
    target.drawImage(layer, 0, 0);
    target.restore();
  }
}
