/** Sound plumbing shared by every page: one audio context and a remembered mute. No sounds of its own. */
export const MUTE_KEY = 'fun2026.muted';

export interface Sound {
  readonly muted: boolean;
  setMuted(next: boolean): void;
  /** Call inside a tap or key press: browsers stay silent until then. */
  unlock(): void;
  /** Runs the recipe only when sound is unlocked, audible and working. */
  play(recipe: (ctx: AudioContext, out: AudioNode) => void): void;
}

export function createSound(
  makeContext: () => AudioContext = () => new AudioContext(),
  getStore: () => Storage = () => localStorage,
): Sound {
  let ctx: AudioContext | undefined;
  let out: GainNode | undefined;
  let muted = false;
  try {
    muted = getStore().getItem(MUTE_KEY) === '1';
  } catch {
    /* not remembered */
  }
  const level = () => {
    if (out) out.gain.value = muted ? 0 : 0.7;
  };
  return {
    get muted() {
      return muted;
    },
    setMuted(next) {
      muted = next;
      level();
      try {
        getStore().setItem(MUTE_KEY, next ? '1' : '0');
      } catch {
        /* not remembered */
      }
    },
    unlock() {
      try {
        if (!ctx) {
          ctx = makeContext();
          out = ctx.createGain();
          out.connect(ctx.destination);
          level();
        }
        // iOS also has 'interrupted', after a call
        if (ctx.state !== 'running') void ctx.resume().catch(() => {});
      } catch {
        ctx = out = undefined;
      }
    },
    play(recipe) {
      if (!ctx || !out || muted) return;
      try {
        recipe(ctx, out);
      } catch {
        /* a failed sound must never stop the trial */
      }
    },
  };
}
