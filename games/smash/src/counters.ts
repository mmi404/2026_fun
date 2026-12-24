/** The only things counted, by the page and by the server: smashes in each category. */
export const COUNTERS = ['work', 'exams', 'traffic', 'ex', 'other'] as const;
export type Category = (typeof COUNTERS)[number];

/** The most smashes one visit may report. */
export const MOST = 200;
