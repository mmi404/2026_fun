/** Three little plates below the ledge, one for each object, the chosen one ringed; and beside them the tool in hand. */
import { OBJECTS } from './objects';
import { KINDS, MARGIN, type Kind, type Label } from './objects/types';
import { paintTool, type Tool } from './tools';

export function createPicker(host: HTMLElement, onPick: (kind: Kind) => void, onTool: () => void) {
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

  const hand = document.createElement('button');
  hand.type = 'button';
  hand.className = 'pick tool';
  hand.innerHTML = '<canvas aria-hidden="true"></canvas><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h12l-4-4M19 15H7l4 4" /></svg>';
  hand.addEventListener('click', onTool);
  host.append(hand);

  return {
    /** Shows the tool in hand; a tap on it changes to the other. */
    hold(tool: Tool, size: number, name: string, label: Label, word: string): void {
      hand.dataset.tool = tool;
      hand.setAttribute('aria-label', name);
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const { canvas: art, shape } = paintTool(tool, 2, word, label.font);
      const canvas = hand.querySelector('canvas')!;
      canvas.width = canvas.height = Math.round(size * dpr);
      const g = canvas.getContext('2d')!;
      const turn = tool === 'hammer' ? 0.6 : 0;
      const scale = (canvas.width * (tool === 'hammer' ? 0.86 : 0.82)) / Math.max(shape.w, shape.h);
      g.translate(canvas.width / 2, canvas.height / 2);
      g.rotate(turn);
      g.drawImage(art, (-shape.w * scale) / 2, (-shape.h * scale) / 2, shape.w * scale, shape.h * scale);
    },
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
