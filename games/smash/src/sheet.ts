/**
 * The sign painter's board: pick a kind of trouble, then a ready line or your own words. What is
 * typed is checked here, kept in memory only, and never sent anywhere.
 */
import type { Lang } from '../../../shared/i18n';
import { COUNTERS, type Category } from './counters';
import { judge } from './safety';
import { strings, SUGGESTIONS, theirThing } from './strings';
import { graphemes, LIMIT, tidy } from './words';

export interface Chosen {
  words: string;
  category: Category;
}

export function createSheet(dialog: HTMLDialogElement, lang: () => Lang, onPaint: (chosen: Chosen) => void) {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => dialog.querySelector<T>(s)!;
  const input = q<HTMLInputElement>('#words');
  const note = q('.note');
  const instead = q<HTMLButtonElement>('.instead');
  const cats = q('.cats');
  const ideas = q('.ideas');
  let category: Category = 'other';

  const say = (text: string, kind = '') => {
    note.textContent = text;
    note.dataset.kind = kind;
    instead.hidden = true;
  };

  /** The one extra button under the note, and what it paints. */
  let paints = '';
  function suggest(label: string, words: string): void {
    paints = words;
    instead.textContent = label;
    instead.hidden = false;
  }

  function done(words: string): void {
    dialog.close();
    onPaint({ words, category });
  }

  function offer(text: string): void {
    const t = strings[lang()];
    const line = tidy(text).trim();
    const judged = judge(line);
    if (judged.kind === 'ok') return done(line);
    if (judged.kind === 'self') {
      input.value = '';
      say(t.selfHarm, 'kind');
    } else if (judged.kind === 'no') say(t.notThat, 'no');
    else if (judged.kind === 'ask') {
      say(t.isJoke, 'kind');
      suggest(t.justJoke, line);
    } else {
      say(t.named, 'no');
      const thing = tidy(theirThing(lang(), judged.name));
      suggest(thing, thing);
    }
  }

  function render(): void {
    const t = strings[lang()];
    cats.setAttribute('aria-label', t.kinds);
    ideas.setAttribute('aria-label', t.ready);
    input.setAttribute('aria-label', t.field);
    input.placeholder = t.short;
    q('.close').setAttribute('aria-label', t.close);
    cats.replaceChildren(
      ...COUNTERS.map((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cat';
        b.dataset.cat = c;
        b.textContent = t[`cat_${c}`];
        b.setAttribute('aria-pressed', String(c === category));
        b.addEventListener('click', () => {
          category = c;
          say('');
          render();
          cats.querySelector<HTMLElement>(`[data-cat="${c}"]`)!.focus();
        });
        return b;
      }),
    );
    ideas.replaceChildren(
      ...SUGGESTIONS[lang()][category].map((text) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'idea';
        b.textContent = text;
        b.addEventListener('click', () => done(text));
        return b;
      }),
    );
  }

  const limit = () => {
    const line = tidy(input.value);
    if (line !== input.value && graphemes(input.value).length > LIMIT) input.value = line;
  };
  input.addEventListener('input', (e) => {
    if ((e as InputEvent).isComposing) return;
    limit();
    say('');
  });
  input.addEventListener('compositionend', limit);
  q<HTMLFormElement>('.own').addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim()) offer(input.value);
    else input.focus();
  });
  instead.addEventListener('click', () => done(paints));
  q('.close').addEventListener('click', () => dialog.close());
  q('.clear').addEventListener('click', () => done(''));
  // a tap outside the board closes it
  dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());

  return {
    render,
    open(words: string): void {
      say('');
      input.value = words;
      render();
      dialog.showModal();
      // the keyboard is left alone until the field itself is tapped
      q('.close').focus();
    },
  };
}
