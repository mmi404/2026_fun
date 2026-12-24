import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAX_HANDS, answer, create, light } from '../rules/engine';
import { ANSWERS } from '../server/answers';
import { deck } from '../server/deck';
import { BN } from './bn';
import { EN } from './en';
import { IDS, optionIds, optionsFor, question, questionFor } from './index';

describe('the question bank', () => {
  it('has at least 60 questions with the same ids and option counts in both languages', () => {
    expect(IDS.length).toBeGreaterThanOrEqual(60);
    expect(Object.keys(BN)).toEqual(IDS);
    for (const id of IDS) expect(BN[id].length).toBe(EN[id].length);
  });

  it('has two or three different options and short lines', () => {
    for (const bank of [EN, BN]) {
      for (const id of IDS) {
        const [q, ...options] = bank[id];
        expect(options.length).toBeGreaterThanOrEqual(2);
        expect(options.length).toBeLessThanOrEqual(3);
        expect(new Set(options).size).toBe(options.length);
        expect([...q].length, id).toBeLessThanOrEqual(52);
        for (const option of options) expect([...option!].length, `${id}: ${option}`).toBeLessThanOrEqual(34);
      }
    }
    expect(new Set(IDS.map((id) => EN[id][0])).size).toBe(IDS.length);
    expect(new Set(IDS.map((id) => BN[id][0])).size).toBe(IDS.length);
  });

  it('writes Bangla in Bangla', () => {
    for (const id of IDS) {
      for (const line of BN[id]) expect(line).toMatch(/[\u0980-\u09ff]|final|^"?OTP/);
    }
  });

  it('has one answer for each, spread over all three positions', () => {
    expect(Object.keys(ANSWERS).sort()).toEqual([...IDS].sort());
    const counts = [0, 0, 0];
    for (const id of IDS) {
      expect(optionIds(id)).toContain(String(ANSWERS[id]));
      counts[ANSWERS[id]]!++;
    }
    for (const n of counts) expect(n / IDS.length).toBeGreaterThan(0.25);
  });
});

describe('seeded order', () => {
  it('never repeats inside a chain and is the same for the same seed', () => {
    for (const seed of [1, 99, 4_000_000_000]) {
      const chain = Array.from({ length: MAX_HANDS }, (_, hand) => questionFor(seed, hand));
      expect(new Set(chain).size).toBe(MAX_HANDS);
      expect(questionFor(seed, 3)).toBe(chain[3]);
    }
    expect(questionFor(1, 0) === questionFor(2, 0) && questionFor(1, 1) === questionFor(2, 1)).toBe(false);
  });

  it('shuffles options without losing any, and labels them alike in both languages', () => {
    const seen = new Set<string>();
    for (let hand = 0; hand < 40; hand++) {
      const id = questionFor(5, hand);
      const order = optionsFor(5, hand);
      seen.add(order.join(''));
      expect([...order].sort()).toEqual(optionIds(id));
      for (const [i, option] of question(id, 'en', order).options.entries()) {
        expect(option.text).toBe(EN[id][Number(order[i]) + 1]);
        expect(question(id, 'bn', order).options[i]!.id).toBe(option.id);
      }
    }
    expect(seen.size).toBeGreaterThan(3);
  });
});

describe('the server deck with the engine', () => {
  it('passes on the right option and explodes on another', () => {
    const deps = { now: () => 0, random: Math.random, deck };
    const player = 'p'.repeat(16);
    for (const right of [true, false]) {
      const bomb = create(deps);
      const turn = bomb.turns[0]!;
      const lit = light(bomb, { turn: turn.token, player }, deps);
      const answerId = String(ANSWERS[turn.questionId as keyof typeof ANSWERS]);
      const choice = right ? answerId : turn.options.find((o) => o !== answerId)!;
      const result = answer(lit.bomb, { turn: turn.token, player, choice }, deps);
      expect(result.ok && result.turn.status).toBe(right ? 'passed' : 'exploded');
    }
  });
});

describe('what the browser downloads', () => {
  it('cannot reach the answers from the page', () => {
    const seen = new Set<string>();
    const walk = (file: string) => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const [, from] of readFileSync(file, 'utf8').matchAll(/(?:from\s+|import\(\s*|import\s+)'(\.[^']+)'/g)) {
        const base = resolve(dirname(file), from!);
        const next = [`${base}.ts`, `${base}/index.ts`].find((f) => existsSync(f));
        if (next) walk(next);
      }
    };
    walk(resolve(import.meta.dirname, '../main.ts'));
    expect([...seen].some((f) => f.endsWith('border.ts'))).toBe(true);
    expect([...seen].filter((f) => f.includes('/server/'))).toEqual([]);
  });
});
