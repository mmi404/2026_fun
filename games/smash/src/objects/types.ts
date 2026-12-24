/** What an object must say about itself so the stage can set it down, break it and picture it. */
import type { Pt } from '../geom';
import type { Sound } from '../../../../shared/sound';

export type Kind = 'bottle' | 'tv' | 'clock';
export const KINDS: Kind[] = ['bottle', 'tv', 'clock'];

/** Canvases hold the object with this much room round it, in object units. */
export const MARGIN = 14;

export interface Label {
  /** the player's words; empty means the year */
  words: string;
  year: string;
  /** font stack for painted titles */
  font: string;
}

export interface Art {
  /** the object as it stands */
  whole: HTMLCanvasElement;
  /** what the shards are cut from */
  broken: HTMLCanvasElement;
  /** more layers an object may animate as it goes */
  layers?: Record<string, HTMLCanvasElement>;
}

export interface Part {
  /** outline in object units: what falls, and, without `paint`, what is cut from the picture */
  points: Pt[];
  /** a loose part that draws itself */
  paint?: (g: CanvasRenderingContext2D) => void;
  /** colour of the broken edge */
  edge?: string;
  /** how much harder than a shard it is thrown */
  fling?: number;
  /** wobbles as it flies */
  spring?: boolean;
}

export interface Smashable {
  kind: Kind;
  half: number;
  tall: number;
  outline: Pt[];
  /** `scale` is canvas pixels per unit */
  paint(scale: number, label: Label): Art;
  /** `hit` is where the blow landed */
  parts(hit: Pt, power: number, rand: () => number, art: Art, label: Label): Part[];
  /** ms of its own death throes, after the impact freeze */
  collapse: number;
  /** draws the death throes; t runs 0..1; the context is in object units */
  dying?(ctx: CanvasRenderingContext2D, art: Art, t: number, gentle: boolean): void;
  crumbs: string[];
  /** puffs of painted smoke */
  smoke?: boolean;
  /** the noise of its end */
  sound(sound: Sound, power: number): void;
}

/** A canvas of the object's full size, with its origin at the top centre. */
export function sheet(half: number, tall: number, scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil((2 * half + 2 * MARGIN) * scale);
  canvas.height = Math.ceil((tall + 2 * MARGIN) * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.translate(half + MARGIN, MARGIN);
  ctx.lineJoin = ctx.lineCap = 'round';
  return { canvas, ctx };
}

/** Lays a sheet back onto a context that is in object units. */
export function lay(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, half: number, tall: number): void {
  ctx.drawImage(canvas, -half - MARGIN, -MARGIN, 2 * half + 2 * MARGIN, tall + 2 * MARGIN);
}
