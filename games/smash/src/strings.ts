import type { Lang, Strings } from '../../../shared/i18n';
import type { Category } from './counters';

export type Key =
  | 'title' | 'line1' | 'line2' | 'slogan' | 'other' | 'otherLabel' | 'mute' | 'hint' | 'again' | 'crash' | 'broken'
  | 'hit_bottle' | 'hit_tv' | 'hit_clock' | 'name_bottle' | 'name_tv' | 'name_clock' | 'pick'
  | 'tool_hammer' | 'tool_stamp' | 'swap' | 'verdict' | 'stamped'
  | 'write' | 'change' | 'sheetTitle' | 'field' | 'short' | 'paint' | 'close' | 'clear' | 'kinds' | 'ready'
  | 'tip' | 'selfHarm' | 'isJoke' | 'justJoke' | 'notThat' | 'named' | 'theirThing'
  | 'cat_work' | 'cat_exams' | 'cat_traffic' | 'cat_ex' | 'cat_other'
  | 'worldTop' | 'youTop' | 'smashed' | 'youAre' | 'youAreTail' | 'beFirst' | 'firstTail' | 'soFar'
  | 'combo3' | 'combo5' | 'combo10'
  | 'replay' | 'slow' | 'share' | 'save' | 'saved' | 'cardTop' | 'cardInvite' | 'cardCount' | 'cardYear' | 'cardAlt';

export const strings: Strings<Key> = {
  en: {
    title: 'Smash 2026',
    line1: 'Smash',
    line2: '2026',
    slogan: 'Bye bye, old year!',
    other: 'বাংলা',
    otherLabel: 'বাংলা ভাষায় দেখুন',
    mute: 'Mute sound',
    hint: 'Hold, then let go!',
    again: 'Again',
    crash: 'CRASH!',
    broken: 'Smashed to pieces.',
    hit_bottle: 'Glass bottle. Hold, then let go to smash it',
    hit_tv: 'Old television. Hold, then let go to smash it',
    hit_clock: 'Alarm clock. Hold, then let go to smash it',
    name_bottle: 'Bottle',
    name_tv: 'TV',
    name_clock: 'Alarm clock',
    pick: 'What to smash',
    tool_hammer: 'Hammer',
    tool_stamp: 'Rubber stamp',
    swap: 'Change tool',
    verdict: 'CANCELLED',
    stamped: 'CANCELLED!',
    write: 'Paint your words on it',
    change: 'Change',
    sheetTitle: 'What did 2026 do to you?',
    field: 'Your words, up to 24 letters',
    short: 'Up to 24 letters',
    paint: 'Paint it',
    close: 'Close',
    clear: 'No words, just 2026',
    kinds: 'What kind of trouble?',
    ready: 'Ready-made',
    tip: 'Smash the thing, not the person. Your words stay on this phone.',
    selfHarm: 'Not this one. You matter more than any joke. If things feel heavy, please tell someone you trust today.',
    isJoke: 'Is this one a joke? If it’s about you and it feels heavy, please tell someone you trust today.',
    justJoke: 'Just a joke, paint it',
    notThat: 'Let’s not paint that one. Try something else?',
    named: 'People we leave alone. Smash the thing about them.',
    theirThing: '{name}’s excuses',
    cat_work: 'Work',
    cat_exams: 'Exams',
    cat_traffic: 'Traffic',
    cat_ex: 'My ex',
    cat_other: 'Other',
    worldTop: 'The world has smashed',
    youTop: 'You have smashed',
    smashed: '{noun} smashed!',
    youAre: 'You are the',
    youAreTail: '',
    beFirst: 'Nobody has yet.',
    firstTail: 'Be the first!',
    soFar: 'Smashed so far',
    combo3: 'HAT-TRICK!',
    combo5: 'ON FIRE!',
    combo10: 'LEGEND!',
    replay: 'Slow again',
    slow: 'Slow motion',
    share: 'Share',
    save: 'Save picture',
    saved: 'Picture saved.',
    cardTop: 'I smashed',
    cardInvite: 'What will you smash?',
    cardCount: 'World count: {n}',
    cardYear: 'Goodbye 2026',
    cardAlt: 'Your wreckage',
  },
  bn: {
    title: 'ভাঙো ২০২৬',
    line1: 'ভাঙো',
    line2: '২০২৬',
    slogan: 'বিদায় পুরান বছর!',
    other: 'EN',
    otherLabel: 'View in English',
    mute: 'শব্দ বন্ধ করো',
    hint: 'চেপে ধরো, তারপর ছাড়ো!',
    again: 'আবার',
    crash: 'ঝনাৎ!',
    broken: 'ভেঙে চুরমার।',
    hit_bottle: 'কাচের বোতল। চেপে ধরে ছেড়ে দিলেই ভাঙবে',
    hit_tv: 'পুরান টিভি। চেপে ধরে ছেড়ে দিলেই ভাঙবে',
    hit_clock: 'অ্যালার্ম ঘড়ি। চেপে ধরে ছেড়ে দিলেই ভাঙবে',
    name_bottle: 'বোতল',
    name_tv: 'টিভি',
    name_clock: 'অ্যালার্ম ঘড়ি',
    pick: 'কী ভাঙবে',
    tool_hammer: 'হাতুড়ি',
    tool_stamp: 'রাবার স্ট্যাম্প',
    swap: 'অন্যটা নাও',
    verdict: 'বাতিল',
    stamped: 'বাতিল!',
    write: 'নিজের কথা লিখে ভাঙো',
    change: 'বদলাও',
    sheetTitle: '২০২৬ তোমারে কী দিয়ে জ্বালাইছে?',
    field: 'তোমার কথা, ২৪ অক্ষর পর্যন্ত',
    short: '২৪ অক্ষর পর্যন্ত',
    paint: 'লিখে দাও',
    close: 'বন্ধ করো',
    clear: 'লেখা লাগবে না, শুধু ২০২৬',
    kinds: 'কিসের প্যারা?',
    ready: 'রেডিমেড',
    tip: 'মানুষ না, তার কাণ্ডটা ভাঙো। তোমার লেখা এই ফোনেই থাকে।',
    selfHarm: 'এইটা না। যেকোনো মজার চেয়ে তুমি অনেক দামি। মন ভারী লাগলে আজই কাছের কাউকে বলো।',
    isJoke: 'এইটা কি মজা করে লেখা? যদি নিজের কথা হয় আর মন ভারী লাগে, আজই কাছের কাউকে বলো।',
    justJoke: 'মজা করেই লিখেছি',
    notThat: 'এইটা থাক। অন্য কিছু লিখবে?',
    named: 'মানুষ ভাঙি না। তার কাণ্ডটা ভাঙো।',
    theirThing: '{name} অজুহাত',
    cat_work: 'কাজ',
    cat_exams: 'পরীক্ষা',
    cat_traffic: 'জ্যাম',
    cat_ex: 'এক্স',
    cat_other: 'অন্য কিছু',
    worldTop: 'সারা দুনিয়া ভাঙছে',
    youTop: 'তুমি ভাঙছো',
    smashed: '{noun} ভাঙা শেষ!',
    youAre: 'তুমি',
    youAreTail: 'নম্বর',
    beFirst: 'এখনো কেউ ভাঙেনি।',
    firstTail: 'তুমিই শুরু করো!',
    soFar: 'এ পর্যন্ত ভাঙা হইছে',
    combo3: 'হ্যাটট্রিক!',
    combo5: 'ফাটায়া দিলা!',
    combo10: 'ওস্তাদ!',
    replay: 'স্লো-তে দেখো',
    slow: 'স্লো মোশন',
    share: 'শেয়ার করো',
    save: 'ছবি সেভ করো',
    saved: 'ছবি সেভ হইছে।',
    cardTop: 'আমি ভাঙলাম',
    cardInvite: 'তুমি কী ভাঙবে?',
    cardCount: 'সারা দুনিয়ায়: {n}',
    cardYear: 'বিদায় ২০২৬',
    cardAlt: 'তোমার ভাঙাচোরা',
  },
};

/** "Rafi's excuses"; in Bangla the ending follows the last sound of the name. */
export function theirThing(lang: Lang, name: string): string {
  let owner = name;
  if (lang === 'bn') {
    if (/[া-ৌঅ-ঔ]$/.test(name)) owner = `${name}র`;
    else if (/[\u0980-\u09ff]$/.test(name)) owner = `${name}ের`;
    else owner = `${name}-এর`;
  }
  return strings[lang].theirThing.replace('{name}', owner);
}

/** What the counted thing is called: one, and many. */
export const NOUNS: Record<Lang, Record<Category | 'all', [string, string]>> = {
  en: {
    work: ['office headache', 'office headaches'],
    exams: ['exam', 'exams'],
    traffic: ['traffic jam', 'traffic jams'],
    ex: ['ex memory', 'ex memories'],
    other: ['bad thing', 'bad things'],
    all: ['bit of 2026', 'bits of 2026'],
  },
  bn: {
    work: ['অফিসের প্যারা', 'অফিসের প্যারা'],
    exams: ['পরীক্ষা', 'পরীক্ষা'],
    traffic: ['জ্যাম', 'জ্যাম'],
    ex: ['এক্সের স্মৃতি', 'এক্সের স্মৃতি'],
    other: ['ঝামেলা', 'ঝামেলা'],
    all: ['২০২৬-এর ঝামেলা', '২০২৬-এর ঝামেলা'],
  },
};

export const SUGGESTIONS: Record<Lang, Record<Category, string[]>> = {
  en: {
    work: ['Monday meetings', '“One small change”', 'Boss’s 11 PM texts', 'Reply all'],
    exams: ['Surprise quiz', '8 AM maths exam', 'Group project', '“Easy syllabus”'],
    traffic: ['Mirpur Road jam', 'Horns at 7 AM', 'Rickshaw fare fights', 'Four hours in a bus'],
    ex: ['“We need to talk”', 'Old screenshots', 'That one song', 'Seen, no reply'],
    other: ['Load shedding', '2 AM scrolling', 'Slow Wi-Fi', 'My New Year diet'],
  },
  bn: {
    work: ['সোমবারের মিটিং', '“ছোট্ট একটা চেঞ্জ”', 'বসের রাত ১১টার কল', 'মাস শেষের পকেট'],
    exams: ['হঠাৎ ক্লাস টেস্ট', 'সকাল ৮টার ম্যাথ', 'গ্রুপ প্রজেক্ট', '“সিলেবাস তো অল্প”'],
    traffic: ['মিরপুর রোডের জ্যাম', 'সাতসকালের হর্ন', 'রিকশা ভাড়ার ঝগড়া', 'বাসে চার ঘণ্টা'],
    ex: ['“কথা আছে তোমার সাথে”', 'পুরান স্ক্রিনশট', 'ওই গানটা', 'সিন, নো রিপ্লাই'],
    other: ['লোডশেডিং', 'রাত ২টার স্ক্রলিং', 'স্লো ওয়াইফাই', 'নিউ ইয়ারের ডায়েট'],
  },
};
