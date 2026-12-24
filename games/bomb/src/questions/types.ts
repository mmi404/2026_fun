/** [question, then two or three options]. */
export type Entry = readonly [q: string, a: string, b: string, c?: string];
export type Bank = Record<string, Entry>;
