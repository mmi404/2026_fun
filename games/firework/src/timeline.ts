/** What one shell is doing at a given age. Pure, so the no-flashing rule can be tested. */
export const TIMES = { rise: 1.1, open: 1.2, hang: 2.4, fade: 2 } as const;
export const LIFE = TIMES.rise + TIMES.open + TIMES.hang + TIMES.fade;
/** With reduced motion nothing travels: a slow fade in, a rest, a slow fade out. */
export const STILL = { in: 1.8, hold: 3, out: 2.2 } as const;
export const STILL_LIFE = STILL.in + STILL.hold + STILL.out;
export const LAYERS = 3;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number) => 1 - (1 - v) ** 3;

export interface LayerState {
  scale: number;
  alpha: number;
}

export interface BurstState {
  /** 0..1 up the rising trail, or null once burst. */
  rise: number | null;
  /** How much of the trail is still showing. */
  trail: number;
  layers: LayerState[];
  /** Fall since opening, in shell radii. */
  sag: number;
  done: boolean;
}

export function burstState(age: number, still = false): BurstState {
  if (still) {
    const alpha = clamp(age / STILL.in) * clamp((STILL_LIFE - age) / STILL.out);
    return {
      rise: null,
      trail: 0,
      layers: Array.from({ length: LAYERS }, () => ({ scale: 1, alpha })),
      sag: 0,
      done: age >= STILL_LIFE,
    };
  }
  const since = age - TIMES.rise;
  const fadeAt = TIMES.open + TIMES.hang;
  const out = clamp((since - fadeAt) / TIMES.fade);
  return {
    rise: since < 0 ? clamp(age / TIMES.rise) : null,
    trail: since < 0 ? 1 : 1 - clamp(since / 0.7),
    layers: Array.from({ length: LAYERS }, (_, i) => {
      const t = clamp((since - i * 0.16) / TIMES.open);
      return { scale: 0.16 + 0.84 * easeOut(t), alpha: since < 0 ? 0 : clamp((since - i * 0.16) / 0.4) * (1 - out) };
    }),
    sag: 0.1 * clamp((since - TIMES.open) / (TIMES.hang + TIMES.fade)) ** 1.6,
    done: age >= LIFE,
  };
}
