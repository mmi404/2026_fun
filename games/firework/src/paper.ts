/** The sheet itself: a tile of fibres and flecks, drawn once and used as the page background. */
import { seededRandom } from '../../../shared/random';

export const paperTile = (night: boolean): string => paperSheet(night).toDataURL('image/png');

export function paperSheet(night: boolean, size = 300): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(night ? 12 : 11);
  const tone = night ? '234,223,198' : '92,70,40';
  // soft mottling
  for (let i = 0; i < 26; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 60;
    // drawn again across each edge, so the tile has no seam
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        g.addColorStop(0, `rgba(${tone},${night ? 0.014 : 0.022})`);
        g.addColorStop(1, `rgba(${tone},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
  }
  // long fibres
  ctx.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const a = rand() * Math.PI;
    const len = 3 + rand() * 11;
    ctx.strokeStyle = `rgba(${tone},${(night ? 0.04 : 0.07) + rand() * 0.09})`;
    ctx.lineWidth = 0.4 + rand() * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(a) * len * 0.5 + (rand() - 0.5) * 4,
      y + Math.sin(a) * len * 0.5 + (rand() - 0.5) * 4,
      x + Math.cos(a) * len,
      y + Math.sin(a) * len,
    );
    ctx.stroke();
  }
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = `rgba(${tone},${rand() * (night ? 0.16 : 0.28)})`;
    ctx.fillRect(rand() * size, rand() * size, 0.8, 0.8);
  }
  return canvas;
}
