import { bottle } from './bottle';
import { clock } from './clock';
import { tv } from './tv';
import type { Kind, Smashable } from './types';

export const OBJECTS: Record<Kind, Smashable> = { bottle, tv, clock };
