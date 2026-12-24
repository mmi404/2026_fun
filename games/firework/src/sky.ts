/** The night sky: shells rise, open like prints, hang and fade. Plain painting over, no added light. */
import { ORANGE } from './palette';
import { sprite, SPRITE_HALF, WHOLE } from './sprites';
import { burstState, LAYERS } from './timeline';
import type { ShellKey } from './strings';

export interface Shell {
  key: ShellKey;
  /** Burst point and radius in canvas pixels. */
  x: number;
  y: number;
  r: number;
  /** Where the trail starts. */
  fromX: number;
  fromY: number;
  /** Clock time in ms at which it leaves the mortar. */
  at: number;
  travel: number;
}

export interface SkyOptions {
  still: () => boolean;
  /** Called once as each shell opens. */
  onBurst?: () => void;
  /** The clock the shells' `at` is read against; the page's own if not given. */
  now?: () => number;
  /** The height of a water line, in canvas pixels, to reflect the shells in. */
  water?: () => number;
  /** Called when a shell has faded away, so another may be sent up. */
  onDone?: (shell: Shell) => void;
}

/** Canvas pixels per CSS pixel for a sky holding this many shells. */
export const crowdDpr = (count: number, device: number): number => Math.min(device, count > 12 ? 1 : 2);

/** A print's image in the river: upside down, pressed flat and faint. */
export function reflect(
  ctx: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  x: number,
  y: number,
  size: number,
  water: number,
  alpha: number,
): void {
  const height = size * 0.3;
  // the higher the shell, the further down the river its image lies
  const at = water + Math.max(0, water - y) * 0.14 + height / 2;
  ctx.save();
  ctx.globalAlpha = alpha * 0.17;
  ctx.translate(x, at);
  ctx.scale(1, -1);
  ctx.drawImage(image, -size / 2, -height / 2, size, height);
  ctx.restore();
}

export class Sky {
  private shells: (Shell & { burst: boolean })[] = [];
  private frame = 0;
  private readonly canvas: HTMLCanvasElement;
  private readonly options: SkyOptions;

  constructor(canvas: HTMLCanvasElement, options: SkyOptions) {
    this.canvas = canvas;
    this.options = options;
  }

  /** Prints a shell's blocks ahead of time, so the burst itself costs nothing. */
  prepare(shell: Shell): void {
    for (let layer = WHOLE; layer < LAYERS; layer++) this.print(shell, layer);
  }

  launch(shell: Shell): void {
    this.prepare(shell);
    this.shells.push({ ...shell, burst: false });
    this.frame ||= requestAnimationFrame(this.tick);
  }

  clear(): void {
    this.shells = [];
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.canvas.getContext('2d')!.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private print(shell: Shell, layer: number): HTMLCanvasElement {
    return sprite(shell.key, layer, Math.round(shell.r), shell.travel, Math.max(1, shell.r / 55));
  }

  private tick = (): void => {
    this.frame = 0;
    const now = this.options.now?.() ?? performance.now();
    const ctx = this.canvas.getContext('2d')!;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const still = this.options.still();
    const finished: Shell[] = [];
    this.shells = this.shells.filter((shell) => {
      const age = (now - shell.at) / 1000;
      if (age < 0) return true;
      const state = burstState(age, still);
      if (state.done) {
        finished.push(shell);
        return false;
      }
      if (!shell.burst && state.rise === null) {
        shell.burst = true;
        this.options.onBurst?.();
      }
      if (state.trail > 0) this.trail(ctx, shell, state.rise ?? 1, state.trail);
      const y = shell.y + state.sag * shell.r;
      const open = state.layers.every((l) => l.scale > 0.995 && l.alpha === state.layers[0]!.alpha);
      if (open) this.paint(ctx, shell, WHOLE, y, 1, state.layers[0]!.alpha);
      else state.layers.forEach((l, layer) => this.paint(ctx, shell, layer, y, l.scale, l.alpha));
      ctx.globalAlpha = 1;
      const water = this.options.water?.();
      const alpha = state.layers[0]!.alpha;
      if (water && alpha > 0.05) {
        const image = this.print(shell, WHOLE);
        reflect(ctx, image, shell.x, y, image.width * state.layers[0]!.scale, water, alpha);
      }
      return true;
    });
    for (const shell of finished) this.options.onDone?.(shell);
    if (this.shells.length) this.frame ||= requestAnimationFrame(this.tick);
  };

  private paint(ctx: CanvasRenderingContext2D, shell: Shell, layer: number, y: number, scale: number, alpha: number): void {
    if (alpha <= 0.01) return;
    const image = this.print(shell, layer);
    ctx.globalAlpha = alpha;
    // unscaled prints go straight down, the cheapest thing a canvas can do
    if (scale === 1 || scale > 0.995) {
      ctx.drawImage(image, Math.round(shell.x - image.width / 2), Math.round(y - image.height / 2));
    } else {
      const half = Math.round(shell.r) * SPRITE_HALF * scale;
      ctx.drawImage(image, shell.x - half, y - half, half * 2, half * 2);
    }
  }

  /** A string of ember drops following the climbing shell. */
  private trail(ctx: CanvasRenderingContext2D, shell: Shell, rise: number, fade: number): void {
    const head = 1 - (1 - rise) ** 2;
    const unit = Math.max(1, shell.r / 70);
    ctx.fillStyle = ORANGE;
    for (let i = 0; i < 16; i++) {
      const t = head - i * 0.035;
      if (t <= 0) break;
      const x = shell.fromX + (shell.x - shell.fromX) * t + Math.sin(t * 17) * unit * 1.6 * (i ? 1 : 0);
      const y = shell.fromY + (shell.y - shell.fromY) * t;
      ctx.globalAlpha = fade * (1 - i / 17);
      ctx.beginPath();
      ctx.arc(x, y, unit * (i ? 2.1 - i * 0.1 : 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
