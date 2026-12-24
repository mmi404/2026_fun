import { describe, expect, it, vi } from 'vitest';
import { MUTE_KEY, createSound } from './sound';

const store = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return () => ({ getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }) as Storage;
};
const context = () => ({ state: 'running', destination: {}, createGain: () => ({ gain: { value: 1 }, connect() {} }) }) as unknown as AudioContext;

describe('sound', () => {
  it('is silent until unlocked', () => {
    const recipe = vi.fn();
    const sound = createSound(context, store());
    sound.play(recipe);
    expect(recipe).not.toHaveBeenCalled();
    sound.unlock();
    sound.play(recipe);
    expect(recipe).toHaveBeenCalledTimes(1);
  });

  it('remembers mute', () => {
    const shared = store();
    createSound(context, shared).setMuted(true);
    expect(shared().getItem(MUTE_KEY)).toBe('1');
    const again = createSound(context, shared);
    const recipe = vi.fn();
    again.unlock();
    again.play(recipe);
    expect(again.muted).toBe(true);
    expect(recipe).not.toHaveBeenCalled();
  });

  it('survives missing audio, blocked storage and a broken recipe', () => {
    const fail = () => {
      throw new Error('no');
    };
    const none = createSound(fail, fail);
    none.unlock();
    none.setMuted(false);
    none.play(fail);
    const works = createSound(context, fail);
    works.unlock();
    expect(() => works.play(fail)).not.toThrow();
  });
});
