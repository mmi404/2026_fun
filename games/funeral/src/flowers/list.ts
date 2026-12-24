/**
 * The only things a visitor can send: a flower and a set of words, each by id from these lists.
 * The server imports the ids and accepts nothing else. Append only; an id is never reused.
 * Words are dry and formal, name nobody and leave religion alone.
 */
// no import of shared code: the server reads this file too, without a browser's types
type Lang = 'en' | 'bn';

export const FLOWERS = {
  lily: { en: 'Lily', bn: 'লিলি' },
  rose: { en: 'Rose', bn: 'গোলাপ' },
  tuberose: { en: 'Tuberose', bn: 'রজনীগন্ধা' },
  marigold: { en: 'Marigold', bn: 'গাঁদা' },
  pansy: { en: 'Pansy', bn: 'প্যানজি' },
  forgetmenot: { en: 'Forget-me-not', bn: 'মনে-রেখো' },
} as const satisfies Record<string, Record<Lang, string>>;

export const CONDOLENCES = {
  ambitious: { en: 'It was taken from us at its most ambitious.', bn: 'উচ্চাশা যখন তুঙ্গে, ঠিক তখনই সে বিদায় নিল।' },
  fortnight: { en: 'We had hoped for at least a fortnight.', bn: 'আমরা অন্তত দুটি সপ্তাহ আশা করেছিলাম।' },
  plan: { en: 'It leaves behind a very good plan.', bn: 'রেখে গেল একটি চমৎকার পরিকল্পনা।' },
  foreseen: { en: 'Nobody could have foreseen this, except everybody.', bn: 'এমনটা কেউ ভাবতে পারেনি, সবাই ছাড়া।' },
  week: { en: 'It did not live to see a second week.', bn: 'দ্বিতীয় সপ্তাহটি আর তার দেখা হলো না।' },
  equipment: { en: 'Our thoughts are with the unused equipment.', bn: 'অব্যবহৃত সরঞ্জামগুলোর প্রতি আমাদের গভীর সমবেদনা।' },
  monday: { en: 'It died as it lived, waiting for Monday.', bn: 'যেমন ছিল তেমনই গেল, সোমবারের অপেক্ষায়।' },
  announced: { en: 'A brief life, but widely announced.', bn: 'জীবন ছিল সংক্ষিপ্ত, ঘোষণা ছিল ব্যাপক।' },
  surprise: { en: 'Please accept our sincere lack of surprise.', bn: 'আন্তরিকভাবে জানাচ্ছি, আমরা একটুও অবাক হইনি।' },
  briefly: { en: 'You did everything you could, briefly.', bn: 'অল্প কয়েক দিন আপনি সাধ্যমতো সবই করেছিলেন।' },
  resting: { en: 'It is resting now, as you were.', bn: 'সে এখন বিশ্রামে, যেমন আপনিও ছিলেন।' },
  somuch: { en: 'There was so much it meant to do.', bn: 'কত কিছুই না করার ছিল তার।' },
  firstday: { en: 'We shall remember the first day fondly.', bn: 'প্রথম দিনটির কথা আমরা সস্নেহে মনে রাখব।' },
  subscription: { en: 'It is gone. The monthly fee remains.', bn: 'সে চলে গেছে। মাসিক ফি রয়ে গেছে।' },
  sturdier: { en: 'May next year’s be somewhat sturdier.', bn: 'আগামী বছরেরটি যেন আরেকটু টেকসই হয়।' },
  intentions: { en: 'It is survived by its good intentions.', bn: 'তার সদিচ্ছাগুলো আজও বেঁচে আছে।' },
} as const satisfies Record<string, Record<Lang, string>>;

export type FlowerId = keyof typeof FLOWERS;
export type WordsId = keyof typeof CONDOLENCES;

export const FLOWER_IDS = Object.keys(FLOWERS) as FlowerId[];
export const WORD_IDS = Object.keys(CONDOLENCES) as WordsId[];

export interface Laid {
  flower: FlowerId;
  words: WordsId;
}

export const isLaid = (v: unknown): v is Laid =>
  !!v && FLOWER_IDS.includes((v as Laid).flower) && WORD_IDS.includes((v as Laid).words);
