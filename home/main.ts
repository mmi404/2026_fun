import '@fontsource/tiro-bangla/bengali-400.css';
import '@fontsource/tiro-bangla/latin-400.css';
import './style.css';
import { createI18n, type Lang } from '../shared/i18n';
import { strings, type Key } from './strings';
import { THINGS } from './things';

const table = document.querySelector<HTMLElement>('.things')!;
const i18n = createI18n<Key>(strings, render);

const things = THINGS.map((thing, i) => {
  const link = document.createElement('a');
  link.className = `thing thing-${thing.game}`;
  link.href = `/${thing.game}/`;
  const picture = new Image(thing.picture.width, thing.picture.height);
  // things further down the table wait until they are nearly in sight
  if (i > 0) picture.loading = 'lazy';
  picture.src = thing.picture.url;
  picture.alt = '';
  const name = document.createElement('h2');
  const line = document.createElement('p');
  const label = document.createElement('span');
  label.className = 'label';
  label.append(name, line);
  link.append(picture, label);
  table.append(link);
  return { thing, name, line };
});

function render(): void {
  document.title = i18n.t('pageTitle');
  for (const node of document.querySelectorAll<HTMLElement>('[data-t]')) node.textContent = i18n.t(node.dataset.t as Key);
  for (const button of document.querySelectorAll<HTMLElement>('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === i18n.lang));
  }
  document.querySelector('.lang')!.setAttribute('aria-label', i18n.t('langLabel'));
  for (const { thing, name, line } of things) {
    name.textContent = thing.name[i18n.lang];
    line.textContent = thing.line[i18n.lang];
  }
}

for (const button of document.querySelectorAll<HTMLElement>('[data-lang]')) {
  button.addEventListener('click', () => i18n.set(button.dataset.lang as Lang));
}
i18n.start();
