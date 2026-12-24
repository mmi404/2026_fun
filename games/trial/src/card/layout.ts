/**
 * Where every word goes on the 1080x1920 verdict card. Pure: the caller supplies text measuring,
 * so tests can check the boxes of every verdict without drawing anything. No imports.
 */
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** Story apps lay their buttons over the top and bottom of the picture. */
export const SAFE_TOP = 250;
export const SAFE_BOTTOM = HEIGHT - 250;
export const COLUMN = 940;
export const MIN_SIZE = 40;

export interface CardContent {
  lang: 'en' | 'bn';
  guilty: string;
  confession: string;
  sentenceLabel: string;
  sentence: string;
  remark: string;
  chargeTitle: string;
  caseNumber: string;
  invite: string;
  address: string;
  /** "sued by …", when a friend brought the charge */
  suedBy?: string;
}

export type Role = 'guilty' | 'confession' | 'label' | 'sentence' | 'remark' | 'charge' | 'invite' | 'address';

export interface Block {
  role: Role;
  lines: string[];
  font: string;
  size: number;
  lineHeight: number;
  /** the box the lines are centred in */
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Measure = (text: string, font: string) => number;

interface Face {
  family: string;
  weight: number;
  /** line height as a share of the size */
  lead: number;
}

export function faces(lang: 'en' | 'bn'): Record<'verdict' | 'hand' | 'read', Face> {
  return lang === 'en'
    ? {
        verdict: { family: '"Trial Verdict", cursive', weight: 400, lead: 1 },
        hand: { family: '"Reenie Beanie", Atma, cursive', weight: 400, lead: 0.98 },
        read: { family: '"Tiro Bangla", serif', weight: 400, lead: 1.22 },
      }
    : {
        verdict: { family: 'Atma, "Reenie Beanie", cursive', weight: 700, lead: 1 },
        hand: { family: 'Atma, "Reenie Beanie", cursive', weight: 400, lead: 1.3 },
        read: { family: '"Tiro Bangla", serif', weight: 400, lead: 1.34 },
      };
}

const fontOf = (face: Face, size: number) => `${face.weight} ${size}px ${face.family}`;

/** Characters that must stay together, so a Bangla conjunct or an emoji is never cut in two. */
function clusters(word: string): string[] {
  const parts =
    typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter().segment(word)].map((s) => s.segment) : Array.from(word);
  return parts.reduce<string[]>((out, part) => {
    if (out.length && /[\u09CD\u200D]$/.test(out[out.length - 1]!)) out[out.length - 1] += part;
    else out.push(part);
    return out;
  }, []);
}

/** Greedy wrap; a word wider than the column is broken rather than clipped. */
export function wrap(text: string, font: string, width: number, measure: Measure): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const joined = line ? `${line} ${word}` : word;
    if (measure(joined, font) <= width) {
      line = joined;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    if (measure(word, font) <= width) {
      line = word;
      continue;
    }
    for (const part of clusters(word)) {
      if (line && measure(line + part, font) > width) {
        lines.push(line);
        line = '';
      }
      line += part;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Wraps into lines of similar length, so no single word is left stranded at the end. */
function balanced(text: string, font: string, width: number, measure: Measure): string[] {
  const lines = wrap(text, font, width, measure);
  if (lines.length < 2) return lines;
  let best = lines;
  for (let w = width - 40; w > width * 0.6; w -= 40) {
    const next = wrap(text, font, w, measure);
    if (next.length > lines.length || next.join(' ') !== lines.join(' ')) break;
    best = next;
  }
  return best;
}

export function layoutCard(content: CardContent, measure: Measure): Block[] {
  const { lang } = content;
  const face = faces(lang);
  const block = (role: Role, text: string, f: Face, size: number, width = COLUMN): Block => {
    const font = fontOf(f, size);
    const lines = balanced(text, font, width, measure);
    // emoji stand taller than handwriting and need their own line space
    const lineHeight = Math.round(size * (/\p{Extended_Pictographic}/u.test(text) ? Math.max(f.lead, 1.24) : f.lead));
    return { role, lines, font, size, lineHeight, x: (WIDTH - width) / 2, y: 0, w: width, h: lines.length * lineHeight };
  };

  // the word, as large as the card allows, laid across the bench
  let size = lang === 'en' ? 280 : 300;
  while (measure(content.guilty, fontOf(face.verdict, size)) > COLUMN - 40) size -= 10;
  const guilty = block('guilty', content.guilty, face.verdict, size);
  guilty.y = (lang === 'en' ? 942 : 918) - guilty.h / 2;

  const address = block('address', content.address, face.read, 34);
  address.y = SAFE_BOTTOM - address.h;
  const invite = block('invite', content.invite, face.hand, lang === 'en' ? 62 : 44);
  invite.y = address.y - invite.h - 4;

  const top = 1078;
  const room = invite.y - 16 - top;
  const chargeSize = lang === 'en' ? 42 : 32;
  const charge = block('charge', `${content.chargeTitle} · ${content.caseNumber}`, face.hand, chargeSize);
  const label = block('label', content.sentenceLabel, face.hand, lang === 'en' ? 50 : 40);

  const sentenceSizes = [60, 56, 52, 49, 46, 43, MIN_SIZE];
  const confessionSizes = lang === 'en' ? [100, 92, 84, 74, 64, 56, 50, 44, MIN_SIZE] : [66, 60, 54, 50, 46, 44, 42, MIN_SIZE];
  let gap = 18;
  const height = (blocks: Block[]) => blocks.reduce((sum, b) => sum + b.h, 0) + gap * (blocks.length - 2);
  // a charge a friend brought says whose it is, in the same breath
  const quoted = `${content.suedBy ? `${content.suedBy}: ` : ''}“${content.confession}”`;

  const confessions = confessionSizes.map((n) => block('confession', quoted, face.hand, n, COLUMN - 80));
  const sentences = sentenceSizes.map((n) => block('sentence', content.sentence, face.read, n));
  // step the sizes down until both fit, giving up the confession's size twice as readily as the sentence's
  const steps = sentences
    .flatMap((sentence, s) => confessions.map((confession, c) => ({ sentence, confession, s, cost: 2 * s + c })))
    .sort((a, b) => a.cost - b.cost);
  const chosen = steps.find((p) => height([p.confession, label, p.sentence, charge]) <= room) ?? steps[steps.length - 1]!;
  let flow: Block[] = [chosen.confession, label, chosen.sentence, charge];
  // the remark only if it costs the two that matter nothing
  const remark = block('remark', content.remark, face.hand, lang === 'en' ? 46 : MIN_SIZE);
  if (chosen.cost <= 2 && height([...flow, remark]) <= room) flow = [chosen.confession, remark, label, chosen.sentence, charge];

  // the very worst case (a wall of emoji) takes it out of the space between the groups
  gap -= Math.max(0, Math.ceil((height(flow) - room) / (flow.length - 2)));

  // spare paper is shared out between the groups; the label stays with its sentence
  const spare = Math.max(0, room - height(flow)) / flow.length;
  let y = top + spare / 2;
  for (const b of flow) {
    b.y = Math.round(y);
    y += b.h + (b.role === 'label' ? 0 : gap + spare);
  }
  return [guilty, ...flow, invite, address];
}
