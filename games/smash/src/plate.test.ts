import { describe, expect, it } from 'vitest';
import { reading } from './plate';

describe('the bumper plate', () => {
  it('keeps the slogan when there is nothing true to say', () => {
    expect(reading('en', { mine: 0, world: undefined })).toBeUndefined();
  });
  it('shows only the player’s own count with the server silent', () => {
    expect(reading('en', { mine: 1, world: undefined }, 'traffic')).toEqual({ top: 'You have smashed', n: 1, noun: 'traffic jam' });
  });
  it('reads well when small', () => {
    expect(reading('en', { mine: 0, world: 0 })?.noun).toBe('Be the first!');
    expect(reading('en', { mine: 1, world: 3 }, 'traffic')).toMatchObject({ top: 'Traffic jam smashed!', lead: 'You are the', n: 3, suffix: 'rd' });
    expect(reading('en', { mine: 0, world: 1 }, 'ex')).toMatchObject({ n: 1, noun: 'ex memory' });
  });
  it('counts the world when big', () => {
    expect(reading('bn', { mine: 2, world: 1200 }, 'traffic')).toEqual({ top: 'সারা দুনিয়া ভাঙছে', n: 1200, noun: 'জ্যাম' });
  });
});
