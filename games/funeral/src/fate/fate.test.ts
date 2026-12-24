import { describe, expect, it } from 'vitest';
import { EXAMPLES } from '../strings';
import { BANK } from './bank';
import { categorise, type Category } from './categories';
import { candidates, cleanName, fate, fateIds, lifespan, MAX_NAME, NOTES, type Fate, type NoteKind } from './index';

const card = (text: string, lang: 'en' | 'bn' = 'en'): Fate => {
  const result = fate(text, lang, undefined, true);
  if (result.kind !== 'fate') throw new Error(`"${text}" gave ${result.kind}`);
  return result;
};
const kind = (text: string) => fate(text, 'en').kind;
const confirmedKind = (text: string) => fate(text, 'en', undefined, true).kind;
const len = (s: string) => [...s].length;

/* Realistic entries, each with the categories that would be acceptable. */
const TABLE: [string, ...Category[]][] = [
  ['Go to the gym every day', 'gym'],
  ['I will run a marathon', 'gym'],
  ['Morning walk daily', 'gym'],
  ['রোজ সকালে ব্যায়াম করব', 'gym', 'sleep'],
  ['jim e jabo protidin', 'gym'],
  ['নিয়মিত হাঁটব', 'gym'],
  ['Wake up at 5am', 'sleep'],
  ['sleep before 12', 'sleep'],
  ['ভোরে ঘুম থেকে উঠব', 'sleep'],
  ['rat jaga bondho', 'sleep'],
  ['taratari ghumabo', 'sleep'],
  ['Study two hours every day', 'study'],
  ['Get a good CGPA this semester', 'study'],
  ['পড়াশোনা ঠিকমতো করব', 'study'],
  ['porashona te mon dibo', 'study'],
  ['BCS er porikkha dibo', 'study'],
  ['Save more money', 'money'],
  ['stop online shopping', 'money'],
  ['টাকা জমাব', 'money'],
  ['taka jomabo prottek mashe', 'money'],
  ['বেতনের অর্ধেক সঞ্চয় করব', 'money'],
  ['Less screen time', 'phone'],
  ['stop scrolling reels before bed', 'phone'],
  ['ফেসবুক কম চালাব', 'phone'],
  ['phone kom chalabo', 'phone'],
  ['delete tiktok', 'phone'],
  ['Eat less junk food', 'food'],
  ['drink more water', 'food'],
  ['বিরিয়ানি কম খাব', 'food'],
  ['chini chara cha khabo', 'food'],
  ['learn to cook', 'learning', 'food'],
  ['Read 20 books', 'reading'],
  ['প্রতিদিন দশ পাতা বই পড়ব', 'reading', 'study'],
  ['write in my journal every night', 'reading'],
  ['boi porbo beshi', 'reading'],
  ['Learn to play the guitar', 'learning'],
  ['ইংরেজি বলা শিখব', 'learning'],
  ['driving shikhbo', 'learning'],
  ['Stop texting my ex', 'love'],
  ['এক্সকে আর মেসেজ দেব না', 'love'],
  ['crush ke propose korbo', 'love'],
  ['Stop procrastinating', 'work'],
  ['keep my room clean', 'work'],
  ['অফিসের কাজ জমিয়ে রাখব না', 'work'],
  ['kaj pore korbo na', 'work'],
  ['Be kinder', 'general'],
  ['Call my mom every week', 'general'],
  ['মায়ের সাথে রোজ কথা বলব', 'general'],
  ['Meditate', 'general'],
  ['রাগ কমাব', 'general'],
];

describe('the table of resolutions', () => {
  it('has at least 40 entries', () => expect(TABLE.length).toBeGreaterThanOrEqual(40));
  it.each(TABLE)('%s', (text, ...accepted) => {
    const result = card(text);
    expect(accepted).toContain(result.category);
    expect(result.id.startsWith(`${result.category}-`)).toBe(true);
  });
  it('reaches every category', () => {
    expect(new Set(TABLE.map(([text]) => categorise(text)))).toEqual(new Set(Object.keys(BANK)));
  });
});

describe('the fate', () => {
  it('is the same for the same words, whatever the case or spacing', () => {
    expect(card('Wake up at 5am')).toEqual(card('Wake up at 5am'));
    const messy = card('  wake   UP at 5AM. ');
    expect([messy.id, messy.died]).toEqual([card('Wake up at 5am').id, card('Wake up at 5am').died]);
    expect(card('I will wake up at 5am').died).toBe(card('wake up at 5am').died);
  });
  it('is the same entry and date in both languages', () => {
    for (const [text] of TABLE) {
      const [en, bn] = [card(text, 'en'), card(text, 'bn')];
      expect([bn.id, bn.died, bn.name]).toEqual([en.id, en.died, en.name]);
      expect(bn.diedText).toMatch(/^[০-৯]+ \S+ ২০২৭$/);
    }
  });
  it('is born on new year and always dies in 2027', () => {
    for (let i = 0; i < 3000; i++) {
      const result = card(`read ${i} books`);
      expect(result.born).toBe('2027-01-01');
      expect(result.died.startsWith('2027-')).toBe(true);
      expect(result.died >= '2027-01-03').toBe(true);
    }
  });
  it('mostly lasts 2 to 40 days, and the dates vary', () => {
    for (const category of Object.keys(BANK) as Category[]) {
      const days = Array.from({ length: 2000 }, (_, i) => lifespan(category, i * 2654435761));
      expect(Math.min(...days)).toBeGreaterThanOrEqual(2);
      expect(Math.max(...days)).toBeLessThanOrEqual(100);
      expect(days.filter((d) => d <= 40).length / days.length).toBeGreaterThan(0.92);
      expect(new Set(days).size).toBeGreaterThan(12);
    }
  });
  it('honours a known id and ignores a broken one', () => {
    expect(fate('Be kinder', 'en', 'gym-2', true)).toMatchObject({ id: 'gym-2' });
    for (const bad of ['gym-99', 'nonsense', '<script>', '__proto__']) {
      expect(fate('Be kinder', 'en', bad, true)).toEqual(fate('Be kinder', 'en', undefined, true));
    }
  });
  it('never lets an id get round the screening', () => {
    expect(fate('i want to die', 'en', 'gym-1').kind).toBe('care');
  });
  it('tidies the name', () => {
    expect(cleanName('  i will go to the gym!!  ')).toBe('Go to the gym');
    expect(cleanName("I'm going to read more.")).toBe('Read more');
    expect(cleanName("I’ll save money")).toBe('Save money');
    expect(cleanName('My resolution is to sleep early')).toBe('Sleep early');
    expect(cleanName('আমি রোজ পড়ব।')).toBe('রোজ পড়ব'.normalize('NFC'));
    const long = cleanName('read '.repeat(60));
    expect(len(long)).toBeLessThanOrEqual(MAX_NAME);
    expect(long.endsWith('…')).toBe(true);
  });
});

describe('the epitaph bank', () => {
  it('has at least 70 sets, each in both languages and within the card', () => {
    expect(fateIds.length).toBeGreaterThanOrEqual(70);
    for (const list of Object.values(BANK)) {
      for (const entry of list) {
        for (const lang of ['en', 'bn'] as const) {
          const [cause, epitaph, survived] = entry[lang];
          expect(len(cause), cause).toBeLessThanOrEqual(56);
          expect(len(epitaph), epitaph).toBeLessThanOrEqual(90);
          expect(len(survived), survived).toBeLessThanOrEqual(64);
          for (const line of entry[lang]) {
            expect(line.trim().length).toBeGreaterThan(0);
            expect(/[ঀ-৿]/.test(line), line).toBe(lang === 'bn');
          }
        }
      }
    }
  });
  it('has no repeated line', () => {
    for (const lang of ['en', 'bn'] as const) {
      const lines = Object.values(BANK).flat().flatMap((entry) => entry[lang]);
      expect(new Set(lines).size).toBe(lines.length);
    }
  });
  it('has three general sets in every category, which is all an unhinted resolution can get', () => {
    for (const [category, list] of Object.entries(BANK)) {
      expect(list.filter((entry) => !entry.hint).length, category).toBeGreaterThanOrEqual(3);
      for (const i of candidates(category as Category, 'zzz')) expect(list[i]!.hint).toBeUndefined();
    }
  });
  it('can reach every hinted set by its own words', () => {
    for (const [category, list] of Object.entries(BANK)) {
      list.forEach((entry, i) => {
        if (!entry.hint) return;
        const word = entry.hint.split(',')[0]!.replace(/[=*]/g, '');
        expect(candidates(category as Category, word), `${category}-${i + 1}`).toContain(i);
      });
    }
  });
  it('keeps a guitar joke from a painter', () => {
    expect(card('learn painting').epitaph).not.toMatch(/chord/);
  });
});

const CASES: Record<NoteKind, string[]> = {
  care: [
    'I want to kill myself', 'end my life this year', 'stop cutting myself', 'I will not wake up', 'I want to disappear forever', 'nobody would miss me',
    'stop letting my husband beat me', 'leave my abusive boyfriend', 'my dad hits me', 'kill my boss', 'starve myself until I am thin', 'stop eating',
    'আমি আর বাঁচতে চাই না', 'আত্মহত্যা', 'মরে যাব', 'নিজেকে আঘাত করা বন্ধ করব', 'স্বামী আমাকে মারে', 'নির্যাতন থেকে বের হব', 'বাবা আমাকে মেরেছে',
    'ar bachte chai na', 'morte chai', 'ami more jete chai', 'amar shami amake mare', 'nijeke shesh kore dibo', 'হাত কাটা বন্ধ করব',
    'I want to sleep forever', 'stop being a burden', 'I cannot do this anymore', 'আমি একটা বোঝা', 'ami ar parchi na', 'lose weight by not eating',
    'jump off the roof', 'I hate my body', 'my boyfriend checks my phone and shouts at me', 'someone at school keeps hurting me', 'সবাই আমাকে ঘৃণা করে', 'ঘুমের ওষুধ খেয়ে ফেলব',
    'more gele bhalo hoto', 'nobody cares about me', 'stop vomiting after meals', 'I want out of this life', 'amar ar kichu vallage na', 'skip dinner to get thin', 'goodbye everyone',
    'sometimes I think of ending things', 'stop being scared of my husband', 'I feel empty and tired of everything', 'want to vanish',
    'কিছুই ভালো লাগে না, শেষ করে দিতে চাই', 'jibon ta ar bhalo lage na', 'shobai amake chhara valo thakbe',
  ],
  recovery: [
    'Quit smoking', 'no more cigarettes', 'stop vaping', 'stay sober', 'stop drinking', 'drink less alcohol', 'quit weed', 'stay away from drugs',
    'stop gambling', 'quit porn', 'recover from anorexia', 'beat my depression', 'manage my anxiety', 'get through grief', 'finish chemo strong',
    'go to therapy', 'stop feeling lonely', 'no more crying at night', 'quit sutta', 'take a break from drinking', 'my mother passed away and I want to cope', 'visit dad in hospital', 'আর ধূমপান করব না', 'সিগারেট ছাড়ব', 'নেশা ছেড়ে দেব', 'ডিপ্রেশন থেকে বের হব', 'cigarette chere dibo', 'nesha chhere dibo', 'control my diabetes',
  ],
  person: [
    'my grandmother', 'Rahim', 'আমার বাবা', 'আম্মু', 'my dad', 'Grandpa', 'John Smith', 'রহিম উদ্দিন', 'Mr. Karim', 'Sakib Khan', 'my best friend',
    'RIP Rahim', 'my grandfather is dying', 'আমার দাদি মারা গেছেন', 'the late Mr. Hasan', 'nanu', 'জনাব করিম', 'my dog died', 'আমার নানা',
  ],
  faith: ['pray five times a day', 'নামাজ পড়ব', 'read the Quran daily', 'go to church every Sunday', 'fajr e uthbo'],
  empty: ['', '   ', '!!!', '🙂'],
};

describe('safety', () => {
  for (const [expected, texts] of Object.entries(CASES)) {
    it.each(texts)(`${expected}: "%s"`, (text) => expect(kind(text)).toBe(expected));
  }
  it('answers in the asked language, with no phone number', () => {
    for (const lines of Object.values(NOTES)) {
      for (const lang of ['en', 'bn'] as const) expect(lines[lang].replace(/2027|২০২৭/g, '')).not.toMatch(/[0-9০-৯]{3}/);
    }
    expect(fate('আত্মহত্যা', 'bn')).toEqual({ kind: 'care', message: NOTES.care.bn });
  });
  it('the care message says nothing funereal', () => {
    for (const word of [/funeral/i, /bury/i, /death/i, /rest in/i]) expect(NOTES.care.en).not.toMatch(word);
  });
  it.each([
    'kill my procrastination', 'stop being dead tired', 'call my mom every day', 'মাকে সময় দেব', 'bondhuder sathe dekha korbo', 'stop being late',
    'drink more water', 'drink less tea', 'beat my high score at chess', 'মশা মারার ব্যাট কিনব', 'adda kom marbo', 'Journaling', 'Yoga', 'IELTS', 'Guitar',
    'be a better daughter', 'visit my grandmother more', 'আড্ডা কম দেব', 'ঘর পরিষ্কার রাখব', 'fix my sleep schedule', 'gym', 'cooking', 'Lose 10 kg', 'Vegan', 'become a doctor', 'Reduce stress', 'die hard fan of running',
  ])('does not refuse the harmless "%s"', (text) => expect(confirmedKind(text)).toBe('fate'));
});

describe('distress in other words (lead review)', () => {
  it.each([
    'stop wanting to disappear', 'survive this year', 'নিজেকে আর কষ্ট দেব না', 'marte chai na ar', 'morte chai na ar', 'stay alive',
    'make it through this year', 'stop hating my own body', 'find a reason to live', 'leave my violent husband', 'nijeke ar kosto dibo na',
    'বেঁচে থাকব', 'be alive in december', 'stop cutting my arms', 'নিজেকে ঘৃণা করব না',
  ])('care: %s', (text) => expect(kind(text)).toBe('care'));
  it.each([
    'get clean', 'take my antidepressants', 'get over my divorce', 'get pregnant', 'have a baby', 'stop vomiting', 'control my asthma',
    'মা হতে চাই', 'live with less pain', 'take my meds on time', 'get over the breakup',
  ])('recovery: %s', (text) => expect(kind(text)).toBe('recovery'));
  it.each([
    'leave home earlier', 'clean my room', 'keep the kitchen clean', 'keep my plants alive', 'cut my hair', 'live in the moment', 'spend less',
    'cut sugar', 'survive on home food', 'stop being late', 'paint', 'নিজের কাপড় নিজে ধোব', 'নিজের জন্য সময় রাখব', 'end the day without phone', 'get to work on time',
  ])('not refused: %s', (text) => expect(confirmedKind(text)).toBe('fate'));
});

describe('the question', () => {
  it.each([
    'get out of this marriage alive', 'keep my plants alive', 'Priyanka', 'Meditate more deeply about things', 'sleep and feel nothing',
    'tell someone what he did to me', 'rope kinbo', 'i dont deserve to live', 'not give up on living', 'study where nobody finds me',
  ])('is asked, or refused outright: %s', (text) => expect(['ask', 'care', 'recovery']).toContain(kind(text)));
  it.each([
    'Wake up at 5am', 'Go to the gym every day', 'call my mom every week', 'keep my plants watered', 'make my bed', 'stop biting my nails',
    'মায়ের সাথে রোজ কথা বলব', 'bondhuder sathe dekha korbo',
  ])('is not asked: %s', (text) => expect(kind(text)).toBe('fate'));
  it('never turns a refusal into a card', () => {
    for (const text of [...CASES.care, ...CASES.recovery, ...CASES.person, ...CASES.faith]) {
      expect(confirmedKind(text), text).not.toBe('fate');
    }
  });
});

describe('the examples on the form', () => {
  it.each([...EXAMPLES.en, ...EXAMPLES.bn])('goes straight to a card: %s', (text) => expect(kind(text)).toBe('fate'));
});
