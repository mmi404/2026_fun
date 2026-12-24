/**
 * The picture, shown before it goes anywhere. It is painted on opening, so that the Send button can
 * call the share sheet inside its own tap; Save is there for phones that cannot send a file.
 */
import { makeCard, type Card } from './card';

export interface SheetWords {
  label: string;
  printing: string;
  send: string;
  save: string;
  close: string;
  sendFailed: string;
  cardFailed: string;
  retry: string;
}

const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(`.sheet ${selector}`)!;
const root = document.querySelector<HTMLElement>('.sheet')!;

let file: File | undefined;
let message = '';
let words: SheetWords;
let compose: (() => Promise<Card>) | undefined;
let url = '';
let opener: HTMLElement | null = null;
/** Guards against a picture that arrives after the sheet was shut. */
let asked = 0;

function close(): void {
  asked++;
  root.hidden = true;
  if (url) URL.revokeObjectURL(url);
  url = '';
  file = undefined;
  opener?.focus({ preventScroll: true });
}

async function print(): Promise<void> {
  const mine = ++asked;
  const state = $('.sheet-state');
  const send = $<HTMLButtonElement>('.sheet-send');
  const save = $<HTMLAnchorElement>('.sheet-save');
  const picture = $<HTMLImageElement>('img');
  state.textContent = words.printing;
  picture.hidden = send.hidden = save.hidden = $('.sheet-retry').hidden = true;
  try {
    const made = await makeCard(await compose!());
    if (mine !== asked) return;
    file = made;
    url = URL.createObjectURL(made);
    picture.src = save.href = url;
    save.download = made.name;
    picture.hidden = save.hidden = false;
    state.textContent = '';
    let can = false;
    try {
      can = !!navigator.canShare?.({ files: [made] });
    } catch {
      /* no */
    }
    send.hidden = !can;
    save.classList.toggle('primary', !can);
  } catch {
    if (mine !== asked) return;
    state.textContent = words.cardFailed;
    $('.sheet-retry').hidden = false;
  }
}

$('.sheet-close').addEventListener('click', close);
$('.sheet-retry').addEventListener('click', () => void print());
$('.sheet-send').addEventListener('click', () => {
  if (!file) return;
  // nothing is awaited before this: the share sheet needs the tap
  navigator.share({ files: [file], text: message }).catch((error: unknown) => {
    if ((error as Error)?.name !== 'AbortError') $('.sheet-state').textContent = words.sendFailed;
  });
});
addEventListener('keydown', (event) => event.key === 'Escape' && !root.hidden && close());

export function openSheet(card: () => Promise<Card>, text: string, lines: SheetWords): void {
  compose = card;
  message = text;
  words = lines;
  opener = document.activeElement as HTMLElement | null;
  root.setAttribute('aria-label', lines.label);
  $('.sheet-send').textContent = lines.send;
  $('.sheet-save').textContent = lines.save;
  $('.sheet-close').textContent = lines.close;
  $('.sheet-retry').textContent = lines.retry;
  root.hidden = false;
  root.focus({ preventScroll: true });
  void print();
}
