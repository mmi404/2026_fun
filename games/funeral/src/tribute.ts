/**
 * The flowers on the page: sprigs on the corner of the card, the line under it, the book of
 * condolences below and the sheet on which a visitor chooses. Shown for a card that has been sent
 * or received, and nowhere else.
 */
import type { Lang } from '../../../shared/i18n';
import { createTally } from '../../../shared/tally';
import type { Counter } from './counters';
import { flowerSvg } from './flowers/art';
import { cardKey, layFlower, readWreath, type Wreath } from './flowers/client';
import { CONDOLENCES, FLOWER_IDS, FLOWERS, WORD_IDS, type Laid } from './flowers/list';
import { given, random, remember } from './own';
import type { Key } from './strings';

export const tally = createTally<Counter>('funeral');

/** How many sprigs will lie on the card itself. */
const ON_CARD = 3;

export interface Shown {
  /** the card's link in its fixed form */
  card: string;
  /** someone else's card; otherwise the sender has come back to their own */
  received: boolean;
}

const el = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};

export function createTribute(i18n: { readonly lang: Lang; t(key: Key): string }, done: () => void) {
  const reads = new Map<string, Promise<Wreath | null>>();
  const keys = new Map<string, string | null>();
  let shown: Shown | undefined;
  /** undefined while we are asking, null when nobody answers */
  let wreath: Wreath | null | undefined;
  let arriving = false;
  let choice: Laid = pick();

  function pick(): Laid {
    const any = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;
    return { flower: any(FLOWER_IDS), words: any(WORD_IDS) };
  }

  const count = (key: Key, n: number) =>
    i18n.t(key).replace('{n}', i18n.lang === 'bn' ? String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]!) : String(n));

  const keyOf = async (card: string) => {
    if (!keys.has(card)) keys.set(card, await cardKey(card));
    return keys.get(card)!;
  };

  /** Asks once for each card in a visit. */
  function show(next: Shown | undefined): void {
    const changed = next?.card !== shown?.card;
    shown = next;
    if (changed) {
      wreath = undefined;
      choice = pick();
    }
    if (next && changed) {
      const { card } = next;
      void keyOf(card).then(async (key) => {
        if (key && !reads.has(key)) reads.set(key, readWreath(key));
        const read = key ? await reads.get(key)! : null;
        if (shown?.card !== card) return;
        wreath = read;
        paint();
        done();
      });
    }
    paint();
  }

  /** The visitor's own flower, unless it is one that can now be delivered. */
  const mine = () => (shown ? given(shown.card) : undefined);

  function paint(): void {
    const laid = el('.laid');
    const line = el('.mourners');
    const book = el('.book');
    const button = el('.lay');
    const flower = mine();
    laid.replaceChildren();
    line.replaceChildren();
    book.hidden = true;
    button.hidden = true;
    if (!shown) return;

    button.hidden = !shown.received || (!!flower && (flower.delivered || !wreath));
    const others = [...(wreath?.flowers ?? [])];
    if (flower?.delivered) {
      const at = others.findIndex((f) => f.flower === flower.flower && f.words === flower.words);
      if (at >= 0) others.splice(at, 1);
    }
    const sprigs = [...(flower ? [flower] : []), ...others].slice(0, ON_CARD);
    // the newest lies on top, so it goes in last
    sprigs.reverse().forEach((sprig, i) => {
      const node = make('span', `sprig at-${sprigs.length - 1 - i}`);
      node.innerHTML = flowerSvg(sprig.flower);
      if (arriving && i === sprigs.length - 1) node.classList.add('descending');
      laid.append(node);
    });

    if (flower && !flower.delivered) line.textContent = i18n.t('privateLaid');
    else if (wreath === null) line.textContent = shown.received ? '' : i18n.t('unseen');
    else if (wreath && !wreath.total) line.textContent = i18n.t(shown.received ? 'noneYet' : 'noneOwner');
    else if (wreath) {
      const see = make('button', 'see', wreath.total === 1 ? i18n.t('sentOne') : count('sentMany', wreath.total));
      see.type = 'button';
      see.addEventListener('click', () => book.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
      line.append(see);
    }

    if (!wreath?.total) return;
    book.hidden = false;
    book.querySelector('ul')!.replaceChildren(
      ...wreath.flowers.map((entry) => {
        const item = make('li');
        const picture = make('span', 'pressed');
        picture.innerHTML = flowerSvg(entry.flower, true);
        const words = make('div');
        words.append(make('p', 'said', CONDOLENCES[entry.words][i18n.lang]), make('p', 'kind', FLOWERS[entry.flower][i18n.lang]));
        item.append(picture, words);
        return item;
      }),
    );
    const rest = wreath.total - wreath.flowers.length;
    book.querySelector('.more')!.textContent = rest > 0 ? count('more', rest) : '';
  }

  /** The sheet on which the flower and the words are chosen. */
  function choose(): void {
    const radio = (name: 'flower' | 'words', value: string, text: string, picture = '') => {
      const label = make('label');
      const input = make('input');
      input.type = 'radio';
      input.name = name;
      input.value = value;
      input.checked = choice[name] === value;
      input.addEventListener('change', () => (choice = { ...choice, [name]: value }));
      label.append(input);
      if (picture) label.insertAdjacentHTML('beforeend', picture);
      label.append(make('span', '', text));
      return label;
    };
    const flowers = el('.flowers');
    flowers.querySelectorAll('label').forEach((l) => l.remove());
    flowers.append(...FLOWER_IDS.map((id) => radio('flower', id, FLOWERS[id][i18n.lang], flowerSvg(id))));
    el('.words-list').replaceChildren(...WORD_IDS.map((id) => radio('words', id, CONDOLENCES[id][i18n.lang])));
    offer();
  }

  /** What the button can promise. */
  function offer(): void {
    el('.private').textContent = wreath === null ? i18n.t('privateNote') : '';
    el('.lay-it').textContent = i18n.t(wreath === null ? 'layPrivately' : 'layIt');
  }

  /** Lays the chosen flower: delivered if the server takes it, kept here and said so if not. */
  async function lay(): Promise<void> {
    if (!shown) return;
    const { card } = shown;
    const sent = { ...choice };
    const device = given(card)?.device ?? random(16);
    const button = el<HTMLButtonElement>('.lay-it');
    button.disabled = true;
    const key = await keyOf(card);
    const reply = wreath !== null && key ? await layFlower(key, sent, device) : null;
    button.disabled = false;
    if (reply?.mine) {
      remember(card, { ...reply.mine, device, delivered: true });
      reads.set(key!, Promise.resolve(reply));
      tally.add('flowers');
    } else remember(card, { ...sent, device, delivered: false });
    if (shown.card !== card) return;
    wreath = reply ?? null;
    // the sheet closes first, then the flower comes down on the card
    done();
    arriving = true;
    paint();
    arriving = false;
  }

  return { show, choose, lay, offer, loaded: () => wreath !== undefined };
}
