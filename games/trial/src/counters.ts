/** The only things counted, by the page and by the server: summonses opened, confessions finished,
 *  cards shared or saved, suits sent. */
export const COUNTERS = ['summons', 'confessions', 'cards', 'suits'] as const;
export type Counter = (typeof COUNTERS)[number];
