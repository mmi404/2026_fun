import '@fontsource/atma/bengali-400.css';
import '@fontsource/atma/bengali-700.css';
import '@fontsource/reenie-beanie/latin-400.css';
import '@fontsource/tiro-bangla/bengali-400.css';
import '@fontsource/tiro-bangla/latin-400.css';
import './style.css';
import { createI18n, type Lang } from '../../../shared/i18n';
import { accusedScene, judgeScene } from './scene';
import { strings, type Key } from './strings';

const el = <T extends Element>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
};

const i18n = createI18n<Key>(strings, render);

function render(): void {
  document.title = i18n.t('pageTitle');
  for (const node of document.querySelectorAll<HTMLElement>('[data-t]')) {
    node.textContent = i18n.t(node.dataset.t as Key);
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === i18n.lang));
  }
  el('.lang').setAttribute('aria-label', i18n.t('langLabel'));
  for (const [selector, key] of [['.scene', 'sceneLabel'], ['.dock', 'accusedLabel']] as const) {
    el(selector).setAttribute('aria-label', i18n.t(key));
    el(`${selector} title`).textContent = i18n.t(key);
  }
}

el('#judge').innerHTML = judgeScene('');
el('#accused').innerHTML = accusedScene('');

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-lang]')) {
  button.addEventListener('click', () => i18n.set(button.dataset.lang as Lang));
}
// Part 3 opens the witness box from here.
el<HTMLButtonElement>('.confess').addEventListener('click', (event) => {
  (event.currentTarget as HTMLButtonElement).focus();
});

i18n.start();
