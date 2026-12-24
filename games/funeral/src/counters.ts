/** The four anonymous numbers, shared with the server's whitelist. */
export const COUNTERS = ['made', 'shared', 'invited', 'flowers'] as const;
export type Counter = (typeof COUNTERS)[number];
