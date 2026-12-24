/** The practice cracker's own small bank, used when the server cannot be reached. It runs on the
    phone, so these answers are public; none of the server's questions or answers are here. */
import type { Lang } from '../../../../shared/i18n';
import { seededRandom, stableHash } from '../../../../shared/random';
import type { Deck } from '../rules/engine';
import { flipped } from '../rules/flip';
import { shuffled } from './order';

/** [right option's index, [question, three options] in English, the same in Bangla] */
type Item = readonly [number, readonly string[], readonly string[]];

export const PRACTICE: readonly Item[] = [
  [1, ['The milk is boiling over.', 'Film it first', 'Turn the flame down', 'Ask it to stop'], ['দুধ উথলে পড়ছে।', 'আগে ভিডিও করো', 'চুলার আঁচ কমাও', 'দুধকে থামতে বলো']],
  [0, ['Your shoelace is untied.', 'Tie it', 'Cut off the other one too', 'Walk very carefully forever'], ['জুতার ফিতা খুলে গেছে।', 'বেঁধে ফেলো', 'অন্য ফিতাও খুলে দাও', 'সারাজীবন সাবধানে হাঁটো']],
  [2, ['You are sleepy and it is 1 AM.', 'One more episode', 'Start a new hobby', 'Go to sleep'], ['রাত একটা, ঘুম পাচ্ছে।', 'আর এক এপিসোড', 'নতুন শখ শুরু করো', 'ঘুমাতে যাও']],
  [0, ['The door says "Push".', 'Push', 'Pull harder', 'Knock and wait'], ['দরজায় লেখা "ঠেলুন"।', 'ঠেলো', 'আরও জোরে টানো', 'টোকা দিয়ে দাঁড়িয়ে থাকো']],
  [1, ['Your phone says "Storage full".', 'Buy a new phone', 'Delete old videos', 'Shake it to make room'], ['ফোন বলছে "মেমোরি ফুল"।', 'নতুন ফোন কেনো', 'পুরোনো ভিডিও মোছো', 'ঝাঁকিয়ে জায়গা করো']],
  [2, ['A friend lends you a book.', 'Keep it as a memory', 'Lend it to a stranger', 'Return it after reading'], ['বন্ধু একটা বই ধার দিল।', 'স্মৃতি হিসেবে রেখে দাও', 'অচেনা কাউকে ধার দাও', 'পড়া শেষে ফেরত দাও']],
  [0, ['It is very hot outside.', 'Drink water', 'Wear two sweaters', 'Argue with the sun'], ['বাইরে খুব গরম।', 'পানি খাও', 'দুইটা সোয়েটার পরো', 'সূর্যের সাথে ঝগড়া করো']],
  [1, ['You dialled a wrong number.', 'Chat for an hour', 'Say sorry and hang up', 'Ask them for dinner'], ['ভুল নম্বরে ফোন দিয়েছ।', 'এক ঘণ্টা গল্প করো', '"সরি" বলে রেখে দাও', 'দাওয়াত চাও']],
  [2, ['The alarm rings on exam day.', 'Snooze nine times', 'Silence the whole morning', 'Get up'], ['পরীক্ষার দিন অ্যালার্ম বাজল।', 'নয়বার স্নুজ করো', 'পুরো সকাল মিউট করো', 'উঠে পড়ো']],
  [0, ['Someone says "Thank you".', '"You are welcome"', '"Prove it"', '"That will be 20 taka"'], ['কেউ বলল "ধন্যবাদ"।', '"আরে না, ঠিক আছে"', '"প্রমাণ দাও"', '"বিশ টাকা দেন"']],
  [1, ['Your glass of water is full.', 'Pour more in', 'Drink some', 'Balance it on your head'], ['গ্লাসভরা পানি।', 'আরও ঢালো', 'একটু খাও', 'মাথায় নিয়ে ঘোরো']],
  [2, ['The bus is full.', 'Sit on the driver', 'Run beside it for fun', 'Wait for the next one'], ['বাসে পা রাখার জায়গা নাই।', 'ড্রাইভারের কোলে বসো', 'পাশে পাশে দৌড়াও', 'পরের বাসের জন্য দাঁড়াও']],
  [0, ['You spilled tea on the table.', 'Wipe it', 'Blame the table', 'Spill more to even it out'], ['টেবিলে চা পড়ে গেল।', 'মুছে ফেলো', 'টেবিলকে দোষ দাও', 'সমান করতে আরও ঢালো']],
  [1, ['Your friend is telling a long story.', 'Walk away mid-word', 'Listen', 'Start your own, louder'], ['বন্ধু লম্বা গল্প বলছে।', 'মাঝখানে হাঁটা দাও', 'মন দিয়ে শোনো', 'তুমি আরও জোরে শুরু করো']],
];

export const practiceId = (index: number) => `p${index}`;

export function practiceQuestion(id: string, lang: Lang, order: readonly string[]) {
  const [, en, bn] = PRACTICE[Number(id.slice(1))]!;
  const [q, ...texts] = lang === 'en' ? en : bn;
  return { q: q!, options: order.map((o) => ({ id: o, text: texts[Number(o)]! })) };
}

export const practiceDeck: Deck = {
  question: (seed, hand) => practiceId(shuffled(PRACTICE.map((_, i) => i), seed)[hand % PRACTICE.length]!),
  options: (seed, hand) => shuffled(['0', '1', '2'], seededRandom(stableHash(`${seed}:${hand}`))() * 2 ** 32),
  isCorrect: (id, option) => option === String(PRACTICE[Number(id.slice(1))]![0]),
  flipped,
};
