import { describe, expect, it } from 'vitest';
import { parseAmounts, readTally } from '../../../server/tally';
import { rules } from '../server';
import { readCounts } from './world';

describe('the counter’s guard', () => {
  it('lets only the five categories and whole numbers through, at most 200', () => {
    expect(parseAmounts('{"traffic":3,"ex":500}', rules)).toEqual({ traffic: 3, ex: 200 });
    for (const body of ['{"my boss":1}', '{"work":1.5}', '{"work":"1"}', '{"work":-1}', '{}', '[1]', 'x'])
      expect(() => parseAmounts(body, rules), body).toThrow();
  });
  it('answers with every counter, and the page reads it', async () => {
    const store = { add: async () => {}, read: async () => ({ work: 2, nonsense: 9 }) };
    const response = await readTally(new Request('https://x.test/api/smash/counts'), store, rules);
    expect(readCounts(await response.json())).toEqual({ work: 2, exams: 0, traffic: 0, ex: 0, other: 0 });
  });
  it('does not trust a strange answer', () => {
    for (const data of [null, 'x', {}, { counts: 4 }]) expect(readCounts(data)).toBeUndefined();
    expect(readCounts({ counts: { work: -3, ex: 1.5, other: 1e400 } })).toEqual({});
  });
});
