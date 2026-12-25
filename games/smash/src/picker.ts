/** Three little enamel plates below the ledge, each with its object painted on it; the chosen one has a yellow ring. */
import { OBJECTS } from './objects';
import { KINDS, MARGIN, type Kind, type Label } from './objects/types';

export function createPicker(host: HTMLElement, onPick: (kind: Kind) => void) {
  const buttons = KINDS.map((kind) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pick';
    button.dataset.kind = kind;
    button.innerHTML = '<canvas aria-hidden="true"></canvas>';
    button.addEventListener('click', () => onPick(kind));
    host.append(button);
    return button;
  });

  return {
    choose(kind: Kind): void {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.kind === kind));
    },
    paint(size: number, label: Label, names: Record<Kind, string>): void {
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      for (const button of buttons) {
        const kind = button.dataset.kind as Kind;
        const object = OBJECTS[kind];
        button.setAttribute('aria-label', names[kind]);
        const room = size * (kind === 'bottle' ? 0.86 : 0.8);
        const scale = (room / Math.max(2 * object.half, object.tall)) * dpr;
        const art = object.paint(scale, { ...label, words: '' });
        const canvas = button.querySelector('canvas')!;
        canvas.width = canvas.height = Math.round(size * dpr);
        const g = canvas.getContext('2d')!;
        g.drawImage(
          art.whole,
          canvas.width / 2 - (object.half + MARGIN) * scale,
          canvas.height / 2 - (object.tall / 2 + MARGIN) * scale,
        );
      }
    },
  };
}
