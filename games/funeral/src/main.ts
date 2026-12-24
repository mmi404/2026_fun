import '@fontsource/pirata-one/400.css';
import '@fontsource/old-standard-tt/400.css';
import '@fontsource/old-standard-tt/400-italic.css';
import '@fontsource/tiro-bangla/400.css';
import './style.css';
import { createI18n, type Lang } from '../../../shared/i18n';
import { fillCard, fitCard } from './card';
import { embossSvg } from './emboss';
import { fate } from './fate';
import { strings, type Key } from './strings';

const el = <T extends Element = HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
};

const card = el('.card');
const themeColour = el<HTMLMetaElement>('meta[name="theme-color"]');
const emboss = el('.emboss');
emboss.innerHTML = embossSvg();

/** What is on screen: the specimen until someone arranges something (the form is Part 3). */
let subject: { text: string; id?: string } = { text: 'Wake up at 5am', id: 'sleep-1' };
const SPECIMEN_NAME: Record<Lang, string> = { en: 'Wake up at 5am', bn: 'ভোর ৫টায় ওঠা' };
let specimen = true;

const i18n = createI18n<Key>(strings, render);

function render(): void {
  document.title = i18n.t('title');
  for (const node of document.querySelectorAll<HTMLElement>('[data-s]')) {
    node.textContent = i18n.t(node.dataset.s as Key);
  }
  emboss.setAttribute('aria-label', i18n.t('ornament'));
  for (const button of document.querySelectorAll<HTMLElement>('.lang button')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === i18n.lang));
  }
  show();
}

/** A card for a fate; for everything else a plain page with nothing funereal about it. */
function show(): void {
  const result = fate(subject.text, i18n.lang, subject.id);
  const plain = result.kind !== 'fate';
  el('.ground').dataset.view = plain ? 'note' : 'card';
  card.hidden = plain;
  el('.note').hidden = !plain;
  el('.foot').hidden = plain;
  themeColour.content = plain ? '#fbf7ef' : '#34302c';
  if (result.kind !== 'fate') {
    document.title = 'Goodbye 2026';
    el('.note-text').textContent = result.message;
    return;
  }
  el('.note-text').textContent = '';
  fillCard(card, {
    name: specimen ? SPECIMEN_NAME[i18n.lang] : result.name,
    born: result.bornText,
    died: result.diedText,
    cause: result.cause,
    epitaph: result.epitaph,
    survivedBy: result.survivedBy,
  });
}

/* For the browser tests and for trying lines out until the form exists. It goes through the same
   screening as everything else and nothing leaves the device. */
Object.assign(window, {
  funeralPreview: (text: string, id?: string) => {
    subject = { text, id };
    specimen = false;
    render();
  },
});

for (const button of document.querySelectorAll<HTMLElement>('.lang button')) {
  button.addEventListener('click', () => i18n.set(button.dataset.lang as Lang));
}

i18n.start();
// lettering changes size when the faces arrive
void document.fonts.ready.then(() => !card.hidden && fitCard(card));
document.fonts.addEventListener('loadingdone', () => !card.hidden && fitCard(card));
addEventListener('resize', () => !card.hidden && fitCard(card));
