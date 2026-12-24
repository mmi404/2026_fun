/** Three little enamel plates on the pond, each with its object painted on it; the chosen one is garlanded. */
import { OBJECTS } from './objects';
import { KINDS, MARGIN, type Kind, type Label } from './objects/types';

/** A marigold collar: a ring of round petals. */
function collar(): string {
  let out = '';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    out += `<circle cx="${(32 + Math.cos(a) * 27).toFixed(1)}" cy="${(32 + Math.sin(a) * 27).toFixed(1)}" r="5.4"/>`;
  }
  return `<svg class="collar" viewBox="-2 -2 68 68" aria-hidden="true">${out}</svg>`;
}

export function createPicker(host: HTMLElement, onPick: (kind: Kind) => void) {
  const buttons = KINDS.map((kind) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pick';
    button.dataset.kind = kind;
    button.innerHTML = `${collar()}<canvas aria-hidden="true"></canvas>`;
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
