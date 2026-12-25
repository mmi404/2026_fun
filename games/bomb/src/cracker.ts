/** The cracker's own noises as plain samples: the bang, and the spitting of its fuse. */
import { between, hiss, knock, master, RATE, ring, shower, type Rand } from '../../../shared/tape';

/** One fat cracker going off in a narrow lane. */
export function burst(rand: Rand): Float32Array {
  const tape = new Float32Array(Math.round(2.4 * RATE));
  // the crack: everything at once
  hiss(tape, rand, 0, 3, 0.012, 600, 16000);
  hiss(tape, rand, 0, 2.4, 0.05, 250, 7000);
  // the thump behind it, driven until a phone can play it
  knock(tape, 0, 520, 88, 1.6, 0.17, 7);
  knock(tape, 0, 190, 46, 1, 0.3, 3);
  // the air it moved, rolling away
  hiss(tape, rand, 0.03, 1.5, 0.16, 140, 2200);
  hiss(tape, rand, 0.05, 0.5, 0.42, 120, 1100);
  // back from the walls across the lane, duller each time
  for (const [at, amp, top] of [[0.17, 0.75, 4200], [0.33, 0.42, 2800], [0.54, 0.24, 1900]] as const) {
    hiss(tape, rand, at, amp * 1.7, 0.035, 220, top);
    knock(tape, at, 330, 95, amp * 0.6, 0.08, 4);
  }
  // shreds of paper and grit coming down
  shower(rand, 34, 0.45, 1.5, 1.2, (at, late) => hiss(tape, rand, at, (0.12 + rand() ** 2 * 0.5) * (1 - late * 0.7), 0.004 + rand() * 0.008, 1200, 9000));
  // and a ringing in the ears
  ring(tape, 0.12, 3150, 0.035, 0.45);
  return master(tape, 2);
}

/** A second of fuse, to be repeated: an uneven hiss full of sparks. */
export function sputter(rand: Rand): Float32Array {
  const tape = new Float32Array(Math.round(1.4 * RATE));
  // it breathes: many short overlapping puffs, never a steady tone
  for (let at = -0.05; at < 1.4; at += 0.018 + rand() * 0.03) hiss(tape, rand, Math.max(0, at), 0.45 + rand() * 0.5, 0.03 + rand() * 0.03, 1500, 9000);
  shower(rand, 46, 0, 1.36, 1, (at) => hiss(tape, rand, at, 0.8 + rand() * 1.4, 0.002 + rand() * 0.004, 2000, 14000));
  shower(rand, 8, 0, 1.3, 1, (at) => ring(tape, at, between(rand, 1800, 4200), 0.2, 0.008));
  let peak = 0;
  for (const v of tape) peak = Math.max(peak, Math.abs(v));
  return tape.map((v) => Math.tanh((v / peak) * 2.2));
}
