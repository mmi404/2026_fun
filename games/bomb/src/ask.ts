/** The question and its stamped answer panels, printed on the lower half of the label. */
import type { Lang } from '../../../shared/i18n';
import { question, type QuestionId } from './questions';

export function drawQuestion(host: HTMLElement, id: QuestionId, lang: Lang, order?: readonly string[]): void {
  const { q, options } = question(id, lang, order);
  const heading = host.querySelector('.q')!;
  heading.textContent = q;
  host.querySelector('.choices')!.replaceChildren(
    ...options.map(({ id: option, text }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'panel choice';
      button.dataset.option = option;
      button.textContent = text;
      return button;
    }),
  );
}
