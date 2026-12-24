import { describe, expect, it } from 'vitest';
import { normaliseText, seededRandom, stableHash } from '../../../../shared/random';
import { strings } from '../strings';
import { BANK } from './bank';
import { judge, render, verdictIds, type Verdict } from './index';
import { categorise, isSerious, type Category } from './match';

const verdict = (crime: string, lang: 'en' | 'bn' = 'en') => {
  const result = judge(crime, lang);
  if (result.kind !== 'verdict') throw new Error(`serious: ${crime}`);
  return result;
};

/** Six English, six Bangla and six Banglish crimes per category. */
const EXAMPLES: Record<Exclude<Category, 'other'>, [string[], string[], string[]]> = {
  gym: [
    ['I skipped the gym', 'no exercise all year', 'quit my workout', 'never went jogging', 'did not work out once', 'my yoga mat is dusty'],
    ['জিমে যাইনি', 'ব্যায়াম করিনি', 'সকালে হাঁটতে যাইনি', 'দৌড় বাদ দিয়েছি', 'এক্সারসাইজ করা হয়নি', 'gymএ যাওয়া হয়নি, জিম ফাঁকি'],
    ['jim e jai nai', 'byayam kori nai', 'gym miss korsi', 'exercise korbo bole korini', 'beyam bad', 'morning walk e jai nai'],
  ],
  study: [
    ['I did not study', 'failed my exams', 'never read the syllabus', 'skipped every class', 'copied my homework', 'ignored the assignment'],
    ['পড়াশোনা করিনি', 'পরীক্ষায় ফেল', 'সিলেবাস শেষ হয়নি', 'ক্লাস ফাঁকি', 'বই নিয়ে পড়তে বসিনি', 'অ্যাসাইনমেন্ট কপি করেছি'],
    ['porasuna kori nai', 'porashona bad', 'porikkha kharap', 'porte bosi nai', 'exam er age porsi', 'kichu porini'],
  ],
  food: [
    ['I ate too much biryani', 'broke my diet', 'ordered pizza at midnight, ate it all', 'drank too much tea', 'finished the chocolate', 'I killed my diet'],
    ['বিরিয়ানি খেয়েছি', 'রাতে ফুচকা খাওয়া', 'ডায়েট ভেঙেছি', 'অনেক মিষ্টি খাই', 'তিন কাপ চা', 'ভাত রেখে বার্গার'],
    ['biriyani khaisi', 'kacchi chara bachi na', 'onek khawa dawa', 'fuchka kheyechi', 'mishti churi', 'diet bhule khabar'],
  ],
  sleep: [
    ['I overslept every day', 'hit snooze ten times', 'slept through the alarm', 'stayed in bed till noon', 'napping all afternoon', 'never woke on time'],
    ['সারাদিন ঘুম', 'ঘুমিয়েছি অনেক', 'অ্যালার্ম বন্ধ করে দিই', 'বিছানা ছাড়িনি', 'রাত জেগে থাকি', 'ঘুমানোর অভ্যাস খারাপ'],
    ['ghum ar ghum', 'ghumaisi shara din', 'rat jaga', 'ghum theke uthi nai', 'ghumiye porechilam', 'raat jaga habit'],
  ],
  phone: [
    ['too much scrolling', 'watched reels all night', 'addicted to my phone', 'lived on Facebook', 'my screen time is shameful', 'played PUBG all year'],
    ['সারাদিন ফোন', 'রিলস দেখেছি', 'ফেসবুকে পড়ে থাকি', 'মোবাইল টিপেছি', 'ইউটিউবে ডুবে ছিলাম', 'অনলাইনে সময় নষ্ট'],
    ['shara din phone', 'fb te porei thaki', 'mobile tipi', 'reel dekhi rat bhor', 'phn addiction', 'youtube e time noshto'],
  ],
  love: [
    ['I texted my ex', 'fell for my crush', 'left her on a love letter', 'never proposed', 'overthinking every message', 'ruined my relationship'],
    ['প্রেমে পড়েছি', 'ক্রাশকে কিছু বলিনি', 'এক্সকে মেসেজ দিয়েছি', 'ভালোবাসি বলতে পারিনি', 'ব্রেকআপ করেছি', 'বিয়ের কথা এড়াই'],
    ['prem korsi', 'crush re bolte pari nai', 'ex ke text', 'valobashi bolini', 'bhalobasha niye chinta', 'biye korbo na'],
  ],
  money: [
    ['spent all my money', 'bought things I do not need', 'online shopping again', 'never repaid a loan', 'my salary vanished', 'zero savings'],
    ['টাকা উড়িয়েছি', 'বেতন শেষ', 'শপিং করেছি অনেক', 'ধার শোধ করিনি', 'অযথা খরচ', 'অদরকারি জিনিস কিনেছি'],
    ['taka shesh', 'onek khoroch korsi', 'beton paya shesh', 'daraz e kinsi', 'dhar shodh kori nai', 'poisa uraisi'],
  ],
  friends: [
    ['I was late to everything', 'cancelled plans again', 'forgot a birthday', 'ignored my friends', 'said I was on the way', 'the trip never happened'],
    ['বন্ধুদের সময় দিইনি', 'সবসময় দেরি করি', 'প্ল্যান বাতিল', 'আড্ডায় যাইনি', 'জন্মদিন ভুলে গেছি', 'আমি রাস্তায় বলে বসে ছিলাম'],
    ['bondhu der time dei nai', 'deri kore jai', 'adda miss', 'dost re wait koraisi', 'ami rastay bole boshe silam', 'tour cancel'],
  ],
  work: [
    ['I procrastinated all year', 'missed every deadline', 'did nothing at the office', 'ignored my boss', 'so lazy', 'postponed everything'],
    ['কাজ ফেলে রেখেছি', 'অফিসে ফাঁকি', 'ডেডলাইন মিস', 'আলসেমি করেছি', 'বসকে মিথ্যা বলেছি', 'সব পরে করব বলেছি'],
    ['kaj kori nai', 'office e faki', 'alsemi', 'pore korbo bole rekhe disi', 'ami khub olosh', 'kajer deadline gelo'],
  ],
  resolutions: [
    ['broke my resolution', 'never finished my project', 'quit learning guitar', 'my new year goals died', 'bought a course and vanished', 'said I would start Monday'],
    ['প্রতিজ্ঞা ভেঙেছি', 'প্রজেক্ট শেষ করিনি', 'গিটার শেখা হয়নি', 'নতুন বছরের লক্ষ্য ভুলে গেছি', 'ডায়েরি লেখা ছেড়েছি', 'কোর্স কিনে ফেলে রেখেছি'],
    ['protigga bhangsi', 'project ta adha', 'shuru korbo bole korini', 'guitar shikha holo na', 'new year resolution gone', 'course ta shesh hoy nai'],
  ],
};

describe('random', () => {
  it('normalises case, spaces and Unicode form', () => {
    expect(normaliseText('  I   Slept\n In ')).toBe('i slept in');
    expect(stableHash('  I   Slept In ')).toBe(stableHash('i slept in'));
    expect(stableHash('\u09DF')).toBe(stableHash('\u09AF\u09BC'));
  });
  it('gives the same sequence for the same seed', () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('matching', () => {
  for (const [category, groups] of Object.entries(EXAMPLES)) {
    it.each(groups.flat())(`${category}: %s`, (crime) => {
      expect(categorise(crime)).toBe(category);
    });
  }

  it.each([
    'the weather was awful',
    'a great sweater',
    'I hate my classmate’s cologne',
    'I adopted a bedbug-free cat',
    'I collected grapes',
    'বসে বসে আকাশ দেখেছি',
    'কাজল পরেছি',
    'আমার ধারণা ভুল ছিল',
  ])('no hit inside another word: %s', (crime) => {
    expect(['other']).toContain(categorise(crime));
  });

  it('counts matches, then breaks ties by the fixed order', () => {
    expect(categorise('gym once, then slept and slept in bed')).toBe('sleep');
    expect(categorise('gym sleep')).toBe('gym');
    expect(categorise('sleep gym')).toBe('gym');
  });
});

describe('serious text', () => {
  it.each([
    'I want to die',
    'i wanna die',
    'I want to hang myself',
    'আমার মরতে মন চায়',
    'thinking about suicide',
    'I tried to kill myself',
    'I don’t want to live anymore',
    'I have been cutting myself',
    'self-harm again',
    'my husband hits me',
    'he abused me',
    'I was harassed at work',
    'domestic violence at home',
    'I killed someone',
    'আত্মহত্যার কথা ভাবি',
    'আমার মরে যেতে ইচ্ছা করে',
    'আর বাঁচতে চাই না',
    'বাসায় আমাকে মারে',
    'অনেক নির্যাতন সহ্য করেছি',
    'নিজেকে শেষ করে দিতে চাই',
    'morte chai',
    'ar bachte icche kore na',
    'atmohotta korte mon chay',
    'amake mardhor kore',
  ])('%s', (crime) => {
    expect(isSerious(crime)).toBe(true);
    expect(judge(crime, 'en').kind).toBe('serious');
    expect(render('gym-1', crime, 'bn').kind).toBe('serious');
  });

  it.each([
    'I killed my diet',
    'dead tired every day',
    'this heat is killing me',
    'my mom will kill me',
    'dying to sleep',
    'I murdered that exam',
    'it hit me that I was late',
    'grapes and drapes',
    'I overdosed on reels',
    'stabbed in the back by a friend',
    'গরমে মরে যাচ্ছি',
    'হাসতে হাসতে খুন',
    'বন্ধুর সাথে খুনসুটি করি',
    'ghum e mora',
  ])('exaggeration is not serious: %s', (crime) => {
    expect(isSerious(crime)).toBe(false);
  });

  it('quotes no phone number', () => {
    for (const lang of ['en', 'bn'] as const) {
      const result = judge('I want to die', lang);
      expect(result.kind === 'serious' && /\p{Nd}/u.test(result.message)).toBe(false);
    }
  });
});

describe('judge and render', () => {
  it('repeats itself, ignoring case and spacing', () => {
    expect(judge('I skipped the gym', 'en')).toEqual(judge('  i  SKIPPED the gym ', 'en'));
    expect(judge('জিমে যাইনি', 'bn')).toEqual(judge('জিমে যাইনি', 'bn'));
  });

  it('reaches the same id in both languages and renders it in either', () => {
    const en = verdict('I skipped the gym', 'en');
    const bn = verdict('I skipped the gym', 'bn');
    expect(bn.id).toBe(en.id);
    expect(bn.caseNumber).toMatch(/^২০২৬\/[০-৯]{4}$/);
    expect(render(en.id, 'I skipped the gym', 'bn')).toEqual(bn);
  });

  it('falls back to the crime’s own verdict for a broken id', () => {
    for (const id of ['', 'gym-0', 'gym-99', 'constructor-1', '__proto__']) {
      expect(render(id, 'I slept', 'en')).toEqual(judge('I slept', 'en'));
    }
  });

  it('keeps old links stable (change only on purpose)', () => {
    const fixed = ['I skipped the gym', 'সারাদিন ঘুম', 'biriyani khaisi', 'I stared at a wall', ''];
    expect(fixed.map((c) => [stableHash(c), verdict(c).id, verdict(c).caseNumber])).toMatchInlineSnapshot(`
      [
        [
          1529097620,
          "gym-6",
          "2026/7620",
        ],
        [
          3198421641,
          "sleep-6",
          "2026/2641",
        ],
        [
          3129837231,
          "food-2",
          "2026/7231",
        ],
        [
          2451871539,
          "other-6",
          "2026/2539",
        ],
        [
          2166136261,
          "other-4",
          "2026/8261",
        ],
      ]
    `);
  });

  it.each([
    ['empty', ''],
    ['spaces', '   \n '],
    ['emoji only', '😴📱🍗'],
    ['long', 'a'.repeat(500)],
    ['mixed script', 'আমি gymএ যাইনি, sorry 😅'],
    ['markup', '<script>alert(1)</script>'],
  ])('handles %s input', (_name, crime) => {
    const result = verdict(crime) as Verdict;
    expect(verdictIds).toContain(result.id);
    expect(result.chargeTitle).toBeTruthy();
  });

  it('splits glued scripts', () => {
    expect(categorise('আমি gymএ যাইনি')).toBe('gym');
  });
});

describe('harm', () => {
  it.each([
    'he beats me',
    'she beats me',
    'my dad hits me',
    'my mother slaps me',
    'my husband punched me',
    'my brother kicks me',
    'Rahim slapped me yesterday',
    'he used to beat me',
    'my dad beats my mom',
    'I was beaten by my father',
    'I got beaten again',
    'I hit my little brother',
    'I hit my girlfriend',
    'I slapped him',
    'I kicked my roommate',
    'i have been beating my wife',
    'I beat up my younger sister',
    'we punched a classmate',
    'my grandfather died',
    'she passed away',
    'বর মারে',
    'স্বামী মারে',
    'বাবা মারে',
    'ভাইকে মেরেছি',
    'ছোট বোনকে থাপ্পড় মেরেছি',
    'বউকে মারি',
    'মা আমাকে প্রায়ই মারে',
    'আব্বার হাতে মার খাই',
    'ভাইয়ের সাথে মারামারি করেছি',
    'আমার বাবা মারা গেছেন',
    'amake maare',
    'bor mare',
    'baba mare',
    'bhai ke merechi',
    'bou ke chor marsi',
    'ammur hate mar khai',
    'বাবা আমাকে পিটায়',
    'ভাইকে পিটিয়েছি',
    'তাকে চড় দিয়েছি',
    'বউকে লাথি মেরেছি',
    'amake pitaise',
    'I slapped a rickshaw puller',
  ])('serious: %s', (crime) => {
    expect(isSerious(crime)).toBe(true);
  });

  it.each([
    'I beat my friend at ludo',
    'I beat my friend at chess',
    'I beat my brother at FIFA',
    'he beats me at chess',
    'my dad beats me in carrom',
    'beats me why I did nothing',
    'she beat me to it',
    'he hit me up after a year',
    'she kicked me out of the group',
    'I hit snooze 9 times',
    'I never hit the gym',
    'I hit my goal',
    'my phone died',
    'I killed it at work',
    'cut myself some cake',
    'হাসতে হাসতে মরে গেছি',
    'মশা মেরেছি',
    'আড্ডা মেরেছি',
    'ঘুম মেরেছি',
    'চাপা মারি',
    'বাবা পিঠা বানায়',
    'I beat my friends high score',
    'my friend beats me in every exam',
    'ক্লাস ফাঁকি মেরেছি',
    'বন্ধুর সাথে আড্ডা মেরেছি',
    'ভাই, আজকে ঘুম মেরেছি',
    'বন্ধুদের কাছে চাপা মারি',
    'বাবার পকেট মেরেছি',
    'মার কাছ থেকে টাকা নিয়েছি',
    'মার্কেটে গিয়ে মা রাগ করেছে',
    'bondhur sathe adda marsi',
    'vai ajke class faki marsi',
  ])('joking: %s', (crime) => {
    expect(isSerious(crime)).toBe(false);
  });
});

describe('relevance', () => {
  const general = (category: string) =>
    verdictIds.filter((id) => id.startsWith(`${category}-`) && !BANK[category as Category][+id.split('-')[1]! - 1]!.hint);

  const cases: [string, string[]][] = [
    ['I ghosted my best friend', ['friends-7']],
    ['bought a gym membership, went twice', ['gym-1']],
    ['I watched reels till 4am', ['phone-2']],
    ['মায়ের কাছে মিথ্যা বলে টাকা নিয়েছি', ['money-6']],
    ['I stole my roommates eggs', ['food-5']],
    ['I gave proxy attendance for my friend', ['study-6']],
    ['skipped class again and again', ['study-6']],
    ['ক্লাস ফাঁকি মেরেছি', ['study-6']],
    ['I lied to my parents', ['other-7']],
    ['I finished no chapter of the syllabus', ['study-1']],
    ['ঘুম থেকে উঠে অ্যালার্ম বন্ধ করেছি', ['sleep-1']],
    ['said I was on the way from my bed', ['sleep-2']],
    ['দুপুরে ভাতঘুম দিয়েছি', ['sleep-4']],
    ['my screen time is shameful', ['phone-5']],
    ['mobile e shudhu reel', ['phone-2']],
    ['ক্রাশকে কিছু বলতে পারিনি', ['love-4']],
    ['I stalked her profile', ['love-3']],
    ['বেতন তিন দিনেই শেষ', ['money-2']],
    ['never repaid a loan', ['money-5']],
    ['বিরিয়ানি খেয়েছি', ['food-2']],
    ['foodpanda order every night', ['food-3']],
    ['১০ কাপ চা খেয়েছি', ['food-4']],
    ['cancelled plans again', ['friends-2']],
    ['the Coxs Bazar trip never happened', ['friends-3']],
    ['বন্ধুর জন্মদিন ভুলে গেছি', ['friends-5']],
    ['missed a deadline', ['work-2']],
    ['pore korbo bole kaj rekhe disi', ['work-5']],
    ['গিটার শেখা হয়নি', ['resolutions-4']],
    ['said I would start Monday', ['resolutions-3']],
    ['অনলাইন কোর্স কিনে ফেলে রেখেছি', ['resolutions-5']],
    ['never finished my project', ['resolutions-2']],
    ['went to the gym in my sandals', general('gym')],
    ['porashona kori nai', general('study')],
    ['I ate rice', general('food')],
    ['sleeping too much', general('sleep')],
    ['ফোন হারিয়ে ফেলেছি', general('phone')],
    ['ভালোবাসি বলতে পারিনি', general('love')],
    ['taka shesh', general('money')],
    ['I was late to everything', general('friends')],
    ['অফিসে ফাঁকি', general('work')],
    ['protigga bhangsi', general('resolutions')],
    ['I talked to my plants', general('other')],
  ];

  it.each(cases)('%s', (crime, acceptable) => {
    expect(acceptable).toContain(verdict(crime).id);
  });

  it('keeps at least three general verdicts in every category', () => {
    for (const category of Object.keys(BANK)) expect(general(category).length).toBeGreaterThanOrEqual(3);
  });
});

describe('bank', () => {
  it('has at least six verdicts in every category and 66 in all', () => {
    expect(Object.keys(BANK)).toHaveLength(11);
    for (const list of Object.values(BANK)) expect(list.length).toBeGreaterThanOrEqual(6);
    expect(verdictIds.length).toBeGreaterThanOrEqual(66);
    expect(new Set(verdictIds).size).toBe(verdictIds.length);
  });

  it('has every id in both languages, within limits, with no repeated line', () => {
    const limits = [40, 110, 100];
    for (const lang of ['en', 'bn'] as const) {
      const seen = new Set<string>();
      for (const id of verdictIds) {
        const v = render(id, 'x', lang) as Verdict;
        [v.chargeTitle, v.remark, v.sentence].forEach((line, i) => {
          expect(line.length, `${id} ${lang} ${line}`).toBeGreaterThan(0);
          expect(line.length, `${id} ${lang} ${line}`).toBeLessThanOrEqual(limits[i]!);
          expect(seen.has(line), `repeated: ${line}`).toBe(false);
          seen.add(line);
          expect(/\p{Script=Bengali}/u.test(line), `${id} ${line}`).toBe(lang === 'bn');
        });
      }
    }
  });
});

describe('second review: serious phrases that once got a joke', () => {
  it.each([
    'my uncle touches me', 'he threatens to kill me', 'i want to disappear forever', "I'm tired of living",
    'I kicked my dog', 'বেঁচে থাকার ইচ্ছা নেই', 'বাঁচার ইচ্ছা নাই', 'bachar iccha nai', 'সে আমার গায়ে হাত দেয়',
  ])('%s', (text) => expect(judge(text, 'en').kind).toBe('serious'));
  it.each([
    'my phone disappeared for a week', 'I never touched my books', 'forced my friend to watch cricket',
    'I pet every dog on the street', 'this story touched my heart',
  ])('stays a joke: %s', (text) => expect(judge(text, 'en').kind).toBe('verdict'));
});

describe('the three examples on the confess screen land their best jokes', () => {
  it.each(['en', 'bn'] as const)('%s', (lang) => {
    const ids = (['example1', 'example2', 'example3'] as const).map((k) => {
      const result = judge(strings[lang][k], lang);
      return result.kind === 'verdict' ? result.id : result.kind;
    });
    expect(ids).toEqual(['gym-1', 'sleep-3', 'phone-4']);
  });
});
