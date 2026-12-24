/**
 * SERVER ONLY. A cheap brake on new bombs: a few a minute for each player token, remembered only in
 * this Worker instance's memory. Nothing is stored and no address is read. It stops a stuck button or
 * a lazy loop, not someone who invents a new token each time (PROGRESS.md, "Limits of the brake").
 */
export const PER_MINUTE = 6;
const WINDOW_MS = 60_000;
/** tokens remembered at once, so that invented ones cannot fill the memory */
const MOST = 2000;

export type Brake = (player: string) => boolean;

/** Returns whether this player may have another bomb now. */
export function createBrake(now: () => number = Date.now): Brake {
  const recent = new Map<string, number[]>();
  return (player) => {
    const at = now();
    const times = (recent.get(player) ?? []).filter((t) => at - t < WINDOW_MS);
    const ok = times.length < PER_MINUTE;
    if (ok) times.push(at);
    // re-inserted, so the longest-silent token is the first to be forgotten
    recent.delete(player);
    recent.set(player, times);
    if (recent.size > MOST) recent.delete(recent.keys().next().value!);
    return ok;
  };
}
