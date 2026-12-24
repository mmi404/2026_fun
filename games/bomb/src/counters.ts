/** The only things counted, by the page and by the server: new bombs lit, hands that passed one on,
 *  explosions in a player's own hand, pictures sent or saved. */
export const COUNTERS = ['lit', 'passes', 'booms', 'cards'] as const;
export type Counter = (typeof COUNTERS)[number];
