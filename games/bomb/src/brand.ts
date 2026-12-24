import { seededRandom, stableHash } from '../../../shared/random';

/** Invented labels. The first line is the name; "BRAND" / "মার্কা" is printed under it. */
export const BRANDS: ReadonlyArray<readonly [en: string, bn: string]> = [
  ['Late Assignment', 'লেট অ্যাসাইনমেন্ট'],
  ['Low Battery', 'লো ব্যাটারি'],
  ['Seen Zone', 'সিন জোন'],
  ['Five More Minutes', 'আর পাঁচ মিনিট'],
  ['On The Way', 'রাস্তায় আছি'],
  ['Weak Network', 'দুর্বল নেটওয়ার্ক'],
  ['Missed Alarm', 'মিসড অ্যালার্ম'],
  ['Group Chat', 'গ্রুপ চ্যাট'],
  ['Good Morning', 'গুড মর্নিং'],
  ['Diet From Monday', 'সোমবার থেকে ডায়েট'],
  ['Traffic Jam', 'জ্যামে বসা'],
  ['Extra Phuchka', 'এক্সট্রা ফুচকা'],
  ['Cold Tea', 'ঠান্ডা চা'],
  ['Wrong Group', 'ভুল গ্রুপ'],
  ['Forgotten Password', 'ভুলে যাওয়া পাসওয়ার্ড'],
  ['Power Cut', 'লোডশেডিং'],
  ['Last Minute', 'শেষ মুহূর্ত'],
  ['Empty Wallet', 'খালি মানিব্যাগ'],
  ['Voice Note', 'ভয়েস নোট'],
  ['Screen Time', 'স্ক্রিন টাইম'],
  ['Reply Tomorrow', 'কালকে রিপ্লাই'],
  ['Sleepy Office', 'ঘুমন্ত অফিস'],
  ['Free Wifi', 'ফ্রি ওয়াইফাই'],
  ['Exam Tonight', 'কালকে পরীক্ষা'],
  ['Selfie Forty', 'চল্লিশটা সেলফি'],
  ['Unread Mail', 'না পড়া মেইল'],
  ['Spicy Noodles', 'ঝাল নুডলস'],
  ['Snooze Button', 'স্নুজ বাটন'],
  ['Rickshaw Bargain', 'রিকশার দরদাম'],
  ['Wedding Biryani', 'বিয়ের বিরিয়ানি'],
  ['Lost Charger', 'হারানো চার্জার'],
  ['New Year Plan', 'নতুন বছরের প্ল্যান'],
  ['Silent Mode', 'সাইলেন্ট মোড'],
  ['Typing Forever', 'টাইপ করেই যাচ্ছে'],
  ['Gym Receipt', 'জিমের রসিদ'],
  ['Kacchi Later', 'কাচ্চি পরে হবে'],
  ['Relative Question', 'আত্মীয়ের প্রশ্ন'],
  ['Full Storage', 'মেমোরি ফুল'],
  ['Cheap Umbrella', 'সস্তা ছাতা'],
  ['Midnight Snack', 'রাত দুটার খিদে'],
  ['Unmuted Mic', 'খোলা মাইক'],
  ['Kal Theke Porbo', 'কাল থেকে পড়ব'],
  ['Zero Balance', 'ব্যালেন্স শূন্য'],
  ['Borrowed Pen', 'ধার করা কলম'],
];

/** Which inks lead on this label. */
export const SCHEMES = ['red', 'black', 'twin'] as const;
export const RAY_COUNTS = [16, 20, 24, 28] as const;
export const POSES = ['chest', 'mouth', 'overhead'] as const;

export interface Label {
  seed: number;
  brand: (typeof BRANDS)[number];
  scheme: (typeof SCHEMES)[number];
  rays: (typeof RAY_COUNTS)[number];
  pose: (typeof POSES)[number];
  /** The "registration number" printed at the top. */
  reg: number;
}

/** The same seed (later: the bomb's id) always prints the same label. */
export function makeLabel(seed: string | number): Label {
  const n = typeof seed === 'number' ? seed >>> 0 : stableHash(seed);
  const random = seededRandom(n);
  const pick = <T>(list: ReadonlyArray<T>): T => list[Math.floor(random() * list.length)]!;
  return {
    seed: n,
    brand: pick(BRANDS),
    scheme: pick(SCHEMES),
    rays: pick(RAY_COUNTS),
    pose: pick(POSES),
    reg: 100 + Math.floor(random() * 900),
  };
}
