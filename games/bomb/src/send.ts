/** Sending the picture: drawn as soon as there is a moment, so that the share sheet can be asked for
    inside the tap itself. Where files cannot be shared, it is saved. */
import type { Lang } from '../../../shared/i18n';
import type { Label } from './brand';
import type { Moment } from './card/card';

let last: { key: string; file: Promise<File> } | undefined;

/** The picture for this moment, drawn once however often the screen is redrawn. */
export function pictureFor(moment: Moment, label: Label, lang: Lang): Promise<File> {
  const key = JSON.stringify([moment, label.seed, lang]);
  if (last?.key === key) return last.file;
  const file = import('./card/card').then((card) => card.makeCard(moment, label, lang));
  last = { key, file };
  // a failure is tried again next time
  file.catch(() => last?.file === file && (last = undefined));
  return file;
}

export const canSend = (file: File): boolean => Boolean(navigator.canShare?.({ files: [file] }));

function save(file: File): void {
  const url = URL.createObjectURL(file);
  Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Call inside the tap. `saved` runs if the picture went to the phone's files instead. */
export function send(file: File, text: string, saved: () => void): void {
  const keep = () => {
    save(file);
    saved();
  };
  if (!canSend(file)) return keep();
  navigator.share({ files: [file], text }).catch((error: Error) => {
    if (error.name !== 'AbortError') keep();
  });
}
