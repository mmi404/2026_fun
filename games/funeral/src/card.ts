/** Puts words on the card and makes them fit it. */
export interface CardText {
  name: string;
  born: string;
  died: string;
  cause: string;
  epitaph: string;
  survivedBy: string;
}

const set = (root: Element, selector: string, text: string) => {
  root.querySelector(selector)!.textContent = text;
};

export function fillCard(card: HTMLElement, text: CardText): void {
  set(card, '.name', text.name);
  set(card, '.born', text.born);
  set(card, '.died', text.died);
  set(card, '.cause-text', text.cause);
  set(card, '.epitaph', text.epitaph);
  set(card, '.survived-text', text.survivedBy);
  const length = [...text.name].length;
  card.dataset.name = length > 48 ? 'long' : length > 24 ? 'middling' : 'short';
  fitCard(card);
}

/** Steps the lettering down until it sits inside the rules with the ornament still legible. */
export function fitCard(card: HTMLElement): void {
  const rules = card.querySelector<HTMLElement>('.rules')!;
  const emboss = card.querySelector<HTMLElement>('.emboss')!;
  const floor = Math.min(96, card.clientHeight * 0.17);
  let size = 1;
  card.style.setProperty('--s', '1');
  while (size > 0.78 && (rules.scrollHeight > rules.clientHeight + 1 || emboss.clientHeight < floor)) {
    size -= 0.03;
    card.style.setProperty('--s', size.toFixed(2));
  }
}
