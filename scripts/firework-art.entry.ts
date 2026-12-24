/** The game's own drawing code, gathered for scripts/firework-art.mjs to run in a browser. */
import { inkColor } from '../games/firework/src/colour';
import { seededRandom } from '../shared/random';
import { INDIGO, PAPER, VERMILION } from '../games/firework/src/palette';
import { paperSheet } from '../games/firework/src/paper';
import { drawPlate } from '../games/firework/src/plate';
import { makeCanvas } from '../games/firework/src/print';
import { design } from '../games/firework/src/shells/designs';
import { drawBank } from '../games/firework/src/show/view';
import { reflect } from '../games/firework/src/sky';
import { sprite, WHOLE } from '../games/firework/src/sprites';

const BN = '"Noto Serif Bengali", serif';
const EN = '"Shippori Mincho", serif';

function sheet(ctx: CanvasRenderingContext2D, w: number, h: number, night: boolean, scale: number): void {
  ctx.fillStyle = night ? INDIGO : PAPER;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.fillStyle = ctx.createPattern(paperSheet(night), 'repeat')!;
  ctx.fillRect(0, 0, w / scale, h / scale);
  ctx.restore();
}

/** The chat preview: the title on catalogue paper, and beside it the plate turned to night. */
function preview(): HTMLCanvasElement {
  const canvas = makeCanvas(1200, 630);
  const ctx = canvas.getContext('2d')!;
  sheet(ctx, 1200, 630, false, 2);

  const night = makeCanvas(520, 574);
  const sky = night.getContext('2d')!;
  sheet(sky, 520, 574, true, 2);
  const ground = 500;
  const bank = makeCanvas(520, 574);
  drawBank(bank.getContext('2d')!, { cx: 260, cy: 0, r: 0, ground, unit: 2 });
  sky.drawImage(bank, 0, 0);
  const shell = sprite('chrysanthemum', WHOLE, 206, 1, 4);
  sky.drawImage(shell, Math.round(260 - shell.width / 2), Math.round(236 - shell.height / 2));
  reflect(sky, shell, 260, 236, shell.width, ground, 1);
  ctx.drawImage(night, 652, 28);

  // the double rule about the sheet, and between the two halves
  ctx.strokeStyle = INDIGO;
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 1144, 574);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(19, 19, 1162, 592);
  ctx.fillStyle = INDIGO;
  ctx.fillRect(650, 28, 3, 574);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const say = (text: string, y: number, font: string, colour = INDIGO) => {
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.fillText(text, 340, y, 580);
  };
  say('One Global', 138, `700 104px ${EN}`);
  say('Firework', 264, `700 128px ${EN}`);
  ctx.fillStyle = INDIGO;
  ctx.fillRect(90, 298, 500, 3);
  ctx.fillRect(90, 307, 500, 1.2);
  say('এক পৃথিবী, এক আতশবাজি', 388, `700 52px ${BN}`);
  say('A shell for your midnight', 492, `700 44px ${EN}`, VERMILION);
  say('আপনার মাঝরাতের বাজি', 560, `700 42px ${BN}`, VERMILION);
  return canvas;
}

/** A paper shell before it is sent up: patches of kraft paper pasted over one another, the
 *  maker's label, and the twine loop it is let down into the mortar by. */
function paperShell(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  const random = seededRandom(1883);
  ctx.save();
  ctx.fillStyle = 'rgba(14,26,51,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.22, y + r * 0.9, r * 1.02, r * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(x, y);
  // the loop of twine, lying over to one side
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-r * 0.08, -r * 0.96);
  ctx.bezierCurveTo(-r * 0.75, -r * 1.75, r * 0.85, -r * 1.75, r * 0.1, -r * 0.96);
  ctx.stroke();
  const ball = () => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  };
  ball();
  ctx.fillStyle = '#c9a064';
  ctx.fill();
  ctx.save();
  ball();
  ctx.clip();
  // pasted patches, each a little its own shade
  for (let i = 0; i < 46; i++) {
    ctx.save();
    ctx.translate((random() - 0.5) * r * 2, (random() - 0.5) * r * 2);
    ctx.rotate((random() - 0.5) * 1.1);
    ctx.fillStyle = random() > 0.5 ? 'rgba(240,207,122,0.28)' : 'rgba(107,74,38,0.2)';
    ctx.fillRect(-r * 0.3, -r * 0.13, r * 0.6, r * 0.26);
    ctx.strokeStyle = 'rgba(107,74,38,0.4)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-r * 0.3, -r * 0.13, r * 0.6, r * 0.26);
    ctx.restore();
  }
  const shade = ctx.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.1, 0, 0, r * 1.05);
  shade.addColorStop(0, 'rgba(255,248,225,0.4)');
  shade.addColorStop(0.55, 'rgba(60,38,16,0)');
  shade.addColorStop(1, 'rgba(60,38,16,0.6)');
  ctx.fillStyle = shade;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  // the label, with the flower that is inside
  ctx.rotate(-0.12);
  ctx.fillStyle = PAPER;
  ctx.fillRect(-r * 0.36, -r * 0.5, r * 0.72, r * 1.05);
  ctx.strokeStyle = VERMILION;
  ctx.lineWidth = 2;
  ctx.strokeRect(-r * 0.3, -r * 0.44, r * 0.6, r * 0.93);
  const flower = sprite('chrysanthemum', WHOLE, Math.round(r * 0.25), 1, 1);
  ctx.drawImage(flower, -flower.width / 2, -r * 0.16 - flower.height / 2);
  ctx.fillStyle = INDIGO;
  for (const [at, half] of [[0.22, 0.19], [0.33, 0.14]] as const) ctx.fillRect(-r * half, r * at, r * half * 2, 2.5);
  ctx.restore();
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 2;
  ball();
  ctx.stroke();
  ctx.restore();
}

/** The home table's object: a plate from the book, with the shell it describes lying on it. */
function thing(): HTMLCanvasElement {
  const plate = makeCanvas(600, 560);
  drawPlate(plate, design('chrysanthemum'), { dpr: 2.2, night: false, inkColor: (ink) => inkColor(ink, 1) });
  // on its own paper: a picture with no see-through parts is a quarter of the size
  const full = makeCanvas(600, 560);
  const ctx = full.getContext('2d')!;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 600, 560);
  ctx.drawImage(plate, 0, 0);
  ctx.strokeStyle = INDIGO;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 598, 558);
  paperShell(ctx, 104, 448, 76);
  const small = makeCanvas(480, 448);
  small.getContext('2d')!.drawImage(full, 0, 0, 480, 448);
  return small;
}

Object.assign(window, { art: { preview, thing } });
