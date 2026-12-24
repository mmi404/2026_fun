import type { Lang, Strings } from '../../../shared/i18n';

/* {n} is filled in by the page. Bangla is colloquial Dhaka "তুমি", written for itself. */
const EN = {
  pageTitle: 'Pass the Bomb · a game',
  otherLang: 'বাং',
  mute: 'Sound off',
  mascot: 'A proud, slightly worried tiger holding a long festival cracker with a lit fuse',
  mascotFlipped: 'The same tiger, upside down with his tongue out: the rule has turned',
  mascotHappy: 'The tiger with empty paws, very relieved',
  mascotSinged: 'The tiger, singed and frazzled, fur on end and eyes crossed',
  seconds: 'Seconds left',

  grade: 'ONE PIECE · VERY LOUD',
  pitch: 'Light it, answer one silly thing, throw it at a friend.',
  lightNew: 'Light a bomb',

  readyHead: 'Someone passed you a bomb',
  readyPitch: 'It is lit when you touch it.',
  readyWarn: 'Only a few seconds. Answer like a sensible person. Not like you.',
  lightIt: 'Light it',
  striking: 'Striking the match…',

  rule: 'Answer like a sensible person. Not like you.',
  flipKicker: 'Upside down!',
  flipRule: 'Now answer\nlike YOU',
  missed: 'That did not get through. Tap again, quickly!',

  passHead: 'Phew! You lived',
  passPitch: 'The next fuse waits. Send it to someone who deserves it.',
  passBtn: 'Pass it on',
  copyBtn: 'Copy link',
  copied: 'Copied. Now paste it at a victim.',
  copyByHand: 'Hold the link to copy it:',
  linkLabel: 'The next link',
  didIt: 'Did it blow up?',
  notYet: 'Still in one piece. Hands survived: {n}.',
  cannotAsk: 'No word from the server. Try again in a bit.',
  complete: '{n} hands! The cracker gives up. You all win.',

  boom: 'BOOM!',
  blewHead: 'It blew up',
  causeWrong: 'Wrong answer.',
  causeTimeout: 'Time ran out.',
  causeSensible: 'You answered sensibly. Not this time!',
  causeElsewhere: 'Not on your hands. Well escaped.',
  sumHands: 'Hands',
  sumTime: 'It lasted',
  newBomb: 'Start a new bomb',

  ownHead: 'You threw this one',
  ownPitch: 'You cannot catch your own cracker. Send it to somebody else.',
  heldHead: 'Too slow',
  heldPitch: 'Another thumb got here first. That bomb is theirs now.',
  usedHead: 'Already passed on',
  usedPitch: 'This link is spent. The bomb has moved along.',
  expiredHead: 'Gone damp',
  expiredPitch: 'Nobody lit it for a whole day.',
  goneHead: 'Swept up',
  gonePitch: 'No bomb here. It is over a week old, or the link lost a piece.',

  downHead: 'The cracker shop is shut',
  downPitch: 'Cannot reach the server. Play a practice cracker: one phone, passed hand to hand.',
  practiceBtn: 'Play practice cracker',
  retry: 'Try again',

  practice: 'Practice cracker',
  handHead: 'Hand over the phone',
  handPitch: 'Give it to the next person. No peeking, no helping.',
  handBtn: 'I have it. Light it',
  again: 'Another practice cracker',
  realOne: 'Try the real one',

  busyHead: 'Easy, tiger',
  busyPitch: 'That was a lot of crackers in one minute. Wait a little, then try again.',

  sendPic: 'Send a picture',
  savePic: 'Save the picture',
  drawing: 'Drawing…',
  saved: 'Saved',
  picBoomText: 'The cracker got me in the Pass the Bomb game!',
  picSafeText: 'I made it through my turn in the Pass the Bomb game.',
  cardGame: 'PASS THE BOMB · A GAME',
  cardBoom: 'IT BLEW UP\nON ME',
  cardSafe: 'I\nSURVIVED',
  cardHand: 'hand so far',
  cardHands: 'hands so far',
  cardHeld1: 'hand held it',
  cardHeld: 'hands held it',
  cardLasted: 'it lasted',
  cardTook: 'to answer',
  cardSafeLine: 'Now somebody else gets to sweat.',
  cardFoot: 'A festival cracker game. Nothing really goes off.',
};

export type Key = keyof typeof EN;

const BN: Record<Key, string> = {
  pageTitle: 'পাস দ্য বোম · গেম',
  otherLang: 'EN',
  mute: 'শব্দ বন্ধ',
  mascot: 'গর্বিত কিন্তু একটু চিন্তিত এক বাঘ, হাতে জ্বলন্ত সলতেওয়ালা লম্বা পটকা',
  mascotFlipped: 'সেই বাঘ, মাথা উল্টো, জিভ বের করা: নিয়ম ঘুরে গেছে',
  mascotHappy: 'খালি থাবার বাঘ, হাঁফ ছেড়ে বেঁচেছে',
  mascotSinged: 'ঝলসানো বাঘ, লোম খাড়া, চোখ উল্টে আছে',
  seconds: 'আর কত সেকেন্ড',

  grade: 'এক পিস · বিকট শব্দ',
  pitch: 'সলতে ধরাও, একটা আজব প্রশ্ন সামলাও, তারপর বন্ধুর ঘাড়ে চাপাও।',
  lightNew: 'একটা বোম ধরাও',

  readyHead: 'তোমাকে কেউ বোম ধরিয়ে দিয়েছে',
  readyPitch: 'ছুঁলেই সলতে জ্বলবে।',
  readyWarn: 'সময় মাত্র কয়েক সেকেন্ড। বুঝদার মানুষের মতো উত্তর দাও, নিজের মতো না।',
  lightIt: 'সলতে ধরাও',
  striking: 'ম্যাচের কাঠি ঘষছি…',

  rule: 'বুঝদার মানুষের মতো উত্তর দাও, নিজের মতো না।',
  flipKicker: 'উল্টা!',
  flipRule: 'এবার নিজের মতো\nউত্তর দাও',
  missed: 'যায়নি! তাড়াতাড়ি আবার চাপো।',

  passHead: 'উফ! বেঁচে গেলে',
  passPitch: 'পরের সলতে রেডি। যার প্রাপ্য, তাকে পাঠাও।',
  passBtn: 'পাস করো',
  copyBtn: 'লিংক কপি',
  copied: 'কপি হয়েছে। এবার কারও ইনবক্সে ছুড়ে মারো।',
  copyByHand: 'লিংকটা চেপে ধরে কপি করো:',
  linkLabel: 'পরের লিংক',
  didIt: 'ফাটল নাকি?',
  notYet: 'এখনও আস্ত আছে। টিকেছে {n} হাত।',
  cannotAsk: 'সার্ভারের সাড়া নেই। একটু পরে আবার দেখো।',
  complete: '{n} হাত! পটকাই হার মানল। সবাই জিতলে।',

  boom: 'ধুড়ুম!',
  blewHead: 'ফেটে গেছে',
  causeWrong: 'ভুল উত্তর।',
  causeTimeout: 'সময় শেষ।',
  causeSensible: 'বুঝদার সাজলে। এবার সেটা চলবে না!',
  causeElsewhere: 'তোমার হাতে ফাটেনি। বড় বাঁচা বেঁচেছ।',
  sumHands: 'ঘুরেছে',
  sumTime: 'টিকেছে',
  newBomb: 'নতুন বোম ধরাও',

  ownHead: 'এটা তো তুমিই ছুড়েছ',
  ownPitch: 'নিজের পটকা নিজে ধরা যায় না। অন্য কাউকে পাঠাও।',
  heldHead: 'দেরি করে ফেলেছ',
  heldPitch: 'আরেকজন আগে ধরে ফেলেছে। বোম এখন তার।',
  usedHead: 'আগেই পাস হয়ে গেছে',
  usedPitch: 'এই লিংকের কাজ শেষ। বোম সামনে চলে গেছে।',
  expiredHead: 'পটকা ভিজে গেছে',
  expiredPitch: 'সারা দিনেও কেউ সলতে ধরায়নি।',
  goneHead: 'ঝাড়ু পড়ে গেছে',
  gonePitch: 'এখানে কোনো বোম নেই। এক সপ্তাহের বেশি পুরোনো, নয়তো লিংকটা ভাঙা।',

  downHead: 'পটকার দোকান বন্ধ',
  downPitch: 'সার্ভারে যাওয়া যাচ্ছে না। প্র্যাকটিস পটকা খেলো: এক ফোন, হাতে হাতে ঘুরবে।',
  practiceBtn: 'প্র্যাকটিস পটকা খেলো',
  retry: 'আবার চেষ্টা করো',

  practice: 'প্র্যাকটিস পটকা',
  handHead: 'ফোনটা এগিয়ে দাও',
  handPitch: 'পরের জনের হাতে দাও। উঁকি দেওয়া আর শিখিয়ে দেওয়া মানা।',
  handBtn: 'পেয়েছি। সলতে ধরাও',
  again: 'আরেকটা প্র্যাকটিস পটকা',
  realOne: 'আসলটা খেলে দেখো',

  busyHead: 'আস্তে, বাঘমামা',
  busyPitch: 'এক মিনিটে অনেক পটকা হয়ে গেল। একটু জিরিয়ে আবার চেষ্টা করো।',

  sendPic: 'ছবি পাঠাও',
  savePic: 'ছবিটা সেভ করো',
  drawing: 'ছবি আঁকছি…',
  saved: 'সেভ হয়েছে',
  picBoomText: 'পাস দ্য বোম গেমে পটকা আমার হাতেই ফাটল!',
  picSafeText: 'পাস দ্য বোম গেমে আমার দানটা উতরে গেলাম।',
  cardGame: 'পাস দ্য বোম · একটা গেম',
  cardBoom: 'আমার হাতেই\nফাটল!',
  cardSafe: 'বেঁচে\nগেছি!',
  cardHand: 'হাত ঘুরল',
  cardHands: 'হাত ঘুরল',
  cardHeld1: 'হাত ঘুরল',
  cardHeld: 'হাত ঘুরল',
  cardLasted: 'টিকেছিল',
  cardTook: 'উত্তর দিতে লেগেছে',
  cardSafeLine: 'এবার ঘামবে অন্য কেউ।',
  cardFoot: 'পটকার গেম। সত্যি সত্যি কিছু ফাটে না।',
};

export const strings: Strings<Key> = { en: EN, bn: BN };

/** One of these under every explosion. */
export const QUIPS: Record<Lang, readonly string[]> = {
  en: [
    'Your eyebrows have left the group.',
    'The tiger says this is your fault. The tiger is right.',
    'Scientists confirm: that was loud.',
    'Congratulations, you are well done on one side.',
    'Somewhere, your mother felt that.',
    'Confidence: full. Answer: no.',
    'The neighbours have filed a complaint.',
    'Ten seconds is plenty. For some people.',
    'Your new hairstyle is called "after".',
    'Not a scratch on the friend who sent it.',
    'Please collect your dignity from the floor.',
    'Even the tiger saw it coming.',
    'This will be brought up at weddings.',
    'The cracker has no notes. Only noise.',
  ],
  bn: [
    'ভ্রু দুটো আর ফেরত আসবে না।',
    'বাঘ বলছে দোষ তোমার। বাঘ ঠিকই বলছে।',
    'পাড়ার লোক ভাবল ট্রান্সফরমার গেল।',
    'এক পাশ পুরো ভাজা ভাজা।',
    'আম্মু দূর থেকেও টের পেয়েছে।',
    'কনফিডেন্স ছিল ফুল, উত্তরটাই ভুল।',
    'পাশের বাসার আন্টি বিচার দিয়েছে।',
    'দশ সেকেন্ড অনেক সময়। কারও কারও জন্য।',
    'নতুন হেয়ারস্টাইলের নাম: পোড়া খড়।',
    'যে পাঠিয়েছে, তার গায়ে আঁচড়ও লাগেনি।',
    'ইজ্জতটা মেঝে থেকে তুলে নাও।',
    'বাঘও আগেই বুঝেছিল।',
    'বিয়ের দাওয়াতেও এই কথা উঠবে।',
    'পটকার মনে কোনো দয়া নেই।',
  ],
};

/** The message that travels with the next link. Read cold in a chat, each must plainly be a game. */
export const TAUNTS: Record<Lang, readonly string[]> = {
  en: [
    'I survived the Pass the Bomb game. Your turn to play!',
    'New game: catch the cracker! One silly question, a few seconds.',
    'I proved I am sensible in this game. Now you try.',
    'Have a go at our cracker game. Do not let it pop!',
  ],
  bn: [
    'পাস দ্য বোম গেমে আমি বেঁচে গেছি। এবার তোমার পালা!',
    'নতুন গেম: পটকা ধরো! একটা আজব প্রশ্ন, কয়েক সেকেন্ড সময়।',
    'এই গেমে আমি বুঝদার প্রমাণিত। এবার তোমার পরীক্ষা।',
    'আমাদের পটকার গেমটা খেলে দেখো। হাতে ফাটতে দিয়ো না!',
  ],
};

const DIGITS = '০১২৩৪৫৬৭৮৯';
export const digits = (text: string | number, lang: Lang): string =>
  lang === 'bn' ? String(text).replace(/\d/g, (d) => DIGITS[Number(d)]!) : String(text);

/** A span of time in two units at most: "2 min 5 s". */
export function span(ms: number, lang: Lang): string {
  const total = Math.max(1, Math.round(ms / 1000));
  const units = lang === 'en' ? ['d', 'h', 'min', 's'] : ['দিন', 'ঘণ্টা', 'মিনিট', 'সেকেন্ড'];
  const parts = [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60]
    .map((n, i) => [n, units[i]!] as const);
  const first = parts.findIndex(([n]) => n > 0);
  return digits(
    parts.slice(first, first + 2).filter(([n]) => n > 0).map(([n, unit]) => `${n} ${unit}`).join(' '),
    lang,
  );
}

/** Printed along the black border: the same on both pages, as on a real bilingual label. */
export const BORDER_TEXT = {
  top: 'SUPERIOR QUALITY',
  right: 'আসল মাল · সাবধানে ধরবেন',
  bottom: 'উৎকৃষ্ট মানের পটকা',
  left: 'MADE IN 2026 · ২০২৬ সালে তৈরি',
} as const;
