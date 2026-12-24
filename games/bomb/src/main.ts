import '@fontsource/anek-bangla/bengali-400.css';
import '@fontsource/anek-bangla/bengali-800.css';
import '@fontsource/anek-bangla/latin-400.css';
import '@fontsource/anek-bangla/latin-800.css';
import '@fontsource/bowlby-one/latin-400.css';
import './style.css';
import { createI18n, type Lang } from '../../../shared/i18n';
import { BRANDS, makeLabel, type Label } from './brand';
import { drawBorder } from './border';
import { brandName, drawBrand } from './label/masthead';
import { medallion } from './label/mascot';
import { strings, type Key } from './strings';

const el = <T extends Element = HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
};
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];

/* ?label=N prints a chosen label. ?burn=0..1 and ?test are for the tests and screenshots only. */
const params = new URLSearchParams(location.search);
const i18n = createI18n<Key>(strings, render);
const border = el<SVGSVGElement>('.border');
let burn = Number(params.get('burn') ?? 0);

const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!;
let label: Label = makeLabel(params.has('label') ? Number(params.get('label')) : freshSeed());

const bnDigits = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!);

function drawEdge(): void {
  const box = border.getBoundingClientRect();
  drawBorder(border, Math.round(box.width), Math.round(box.height), burn);
}

/** The brand on top, and again underneath in the other script. */
function drawName(): void {
  drawBrand(el('.brand'), label, i18n.lang);
  const other: Lang = i18n.lang === 'en' ? 'bn' : 'en';
  const twin = el('.twin-name');
  twin.lang = other;
  twin.textContent = other === 'en' ? brandName(label, other).toUpperCase() : brandName(label, other);
}

function render(): void {
  document.title = i18n.t('pageTitle');
  for (const node of all('[data-t]')) node.textContent = i18n.t(node.dataset.t as Key);
  for (const button of all('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === i18n.lang));
  }
  const reg = el('.reg');
  reg.textContent = i18n.lang === 'en' ? `REGD. No. ${label.reg}` : `রেজি. নং ${bnDigits(label.reg)}`;
  const trade = document.createElement('b');
  trade.setAttribute('aria-hidden', 'true');
  reg.append(trade);
  drawName();
  const art = el('.medallion');
  art.setAttribute('aria-label', i18n.t('mascot'));
  art.innerHTML = medallion(label);
}

for (const button of all('[data-lang]')) {
  button.addEventListener('click', () => i18n.set(button.dataset.lang as Lang));
}
el('.another').addEventListener('click', () => {
  const before = label.brand;
  while (label.brand === before) label = makeLabel(freshSeed());
  render();
});

new ResizeObserver(drawEdge).observe(el('.label'));
i18n.start();
drawEdge();
// names are measured to be condensed, so measure again once the fonts have arrived
void document.fonts.ready.then(drawName);
document.fonts.addEventListener('loadingdone', drawName);

/* Nothing asks a question before Part 5; until then this state exists so that every question can be
   checked on a small screen. The texts load only when asked for, and never with their answers. */
async function testHooks(): Promise<void> {
  const [{ drawQuestion }, { IDS }] = await Promise.all([import('./ask'), import('./questions')]);
  let shown: (typeof IDS)[number] | undefined;
  const show = (index: number) => {
    shown = IDS[index]!;
    el('.label').classList.add('asking');
    el('.ask').hidden = false;
    drawQuestion(el('.ask'), shown, i18n.lang);
    drawName();
  };
  if (params.has('q')) show(Number(params.get('q')));
  Object.assign(window, {
    bombTest: {
      questions: IDS.length,
      showQuestion: show,
      brands: BRANDS.length,
      showBrand(index: number) {
        label = { ...label, brand: BRANDS[index]! };
        drawName();
      },
      burn(progress: number) {
        burn = progress;
        drawEdge();
      },
    },
  });
}

if (params.has('test')) void testHooks();
