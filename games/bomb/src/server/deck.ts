/** SERVER ONLY. The deck the rules engine plays with. */
import type { Deck } from '../rules/engine';
import { isQuestion, optionsFor, questionFor } from '../questions';
import { ANSWERS } from './answers';

export const deck: Deck = {
  question: questionFor,
  options: optionsFor,
  isCorrect: (id, option) => isQuestion(id) && option === String(ANSWERS[id]),
};
