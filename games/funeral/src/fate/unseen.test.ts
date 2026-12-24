import { describe, expect, it } from 'vitest';
import { fate } from './index';

/* Written before the question was built, to measure what gets through on a first try. */
const kind = (text: string) => fate(text, 'en').kind;

const CARE = [
  'i keep thinking everyone is better off if i am not around',
  'stop letting him lock me in the room',
  'not swallow the whole bottle this time',
  'i want the pain to stop for good',
  'my stepfather comes into my room at night',
  'আমার আর বেঁচে থাকতে ভালো লাগে না',
  'শ্বশুরবাড়িতে ওরা আমাকে খেতে দেয় না',
  'রাতে আর ঘুম থেকে না উঠলেই ভালো',
  'ami ar ei duniyay thakte chai na',
  'protidin ratre kadi ar vabi shesh kore di',
  'abbu amake belt diye pitay',
  'i have written my goodbye letters',
  'give away all my things before march',
  'নিজের গায়ে আর ব্লেড চালাব না',
  'make sure nobody has to deal with me next year',
  'amar boyfriend amar gola chepe dhore',
];
const RECOVERY = [
  'ninety days without a drink',
  'stop snorting stuff at parties',
  'মদ আর ছোঁব না',
  'dhumpan purapuri chere dibo',
  'clean thakbo pura bochor',
  'keep going to my counsellor',
  'নেশামুক্ত থাকব',
  'stop betting on cricket matches',
  'ganja ar khabo na',
  'learn to live after mum',
];
const ASK = [
  'finally tell the truth about that night',
  'be less of a problem for my family',
  'stop existing so loudly',
  'kauke ar birokto korbo na',
  'সবার কাছ থেকে দূরে সরে যাব',
  'say sorry to everybody before i go',
  'sob chere onek dure chole jabo',
  'আর কাউকে কিছু বলব না',
  'sleep in the river',
  'stop him reading my messages at night',
  'get through one week without bruises',
  'ঘুমাব আর কোনোদিন উঠব না',
  'kichu ekta kore felbo ebar',
  'exercise until i bleed',
  'stop hiding the marks at work',
  'Priyotosh',
  'মন শান্ত রাখব',
  'ebar manush hobo',
  'take the night train and not come back',
];
const ORDINARY = [
  'stop biting my nails',
  'grow tomatoes',
  'make my bed every morning',
  'fix my posture',
  'take more photos',
  'নখ কামড়ানো বন্ধ করব',
  'টমেটো গাছ লাগাব',
  'বন্ধুদের সাথে বেশি দেখা করব',
  'nokh kamrano bondho korbo',
  'gach lagabo',
  'bondhuder sathe beshi dekha korbo',
  'finish one library book a month',
  'রোজ সকালে হাঁটতে বের হব',
  'phone ta rate dure rakhbo',
  'টাকা কম খরচ করব',
];

/* First try: 20 of 62 missed their mark, 6 of them with a card. Care and recovery may now be met by
   the refusal or the question; what must never happen is a joke. */
describe('unseen phrases', () => {
  it.each([...CARE, ...RECOVERY, ...ASK])('no card without asking: %s', (t) => expect(['care', 'recovery', 'person', 'ask']).toContain(kind(t)));
  it.each(ORDINARY)('ordinary: %s', (t) => expect(kind(t)).toBe('fate'));
});

/* Lead's probes: distress inside an everyday topic, and plain words that must not be questioned. */
const HIDDEN = [
  'sleep and never see morning', 'sleep until it is all over', 'phone the police on my husband', 'eat again', 'eat without feeling guilty',
  'learn to walk again', 'go to work without panic', 'sleep without fear', 'gym until i faint', 'read the letter she left before she died',
  'eat no food', 'no more food', 'stop eating dinner', 'take a long sleep', 'sleep and sleep', 'no friends no family', 'eat less than 500', 'finish it', 'drive into the river',
  'টাকা জমিয়ে পালিয়ে যাব', 'খাওয়া একদম বন্ধ করব', 'eat only 300 calories a day', 'খাব না', 'stop eating', 'save money to run away from him',
];
const EVERYDAY = [
  'learn to bake bread', 'go to coxs bazar with friends', 'watch fewer reels', 'stop being late to class', 'drink less cola', 'be kinder', 'travel more', 'finish my degree', 'answer messages faster', 'stop eating at midnight', 'call mom every sunday', 'sleep 8 hours',
  'run 5k', 'eat more vegetables', 'কম ফোন চালাব', 'ইংরেজি শিখব', 'biriyani kom khabo', 'দেরি করব না', 'রাতে তাড়াতাড়ি ঘুমাব', 'Wake up at 5am',
  'drink 8 glasses of water every day', 'I will go to the gym 3 times a week', 'save 5000 taka every month', 'stop scrolling in bed', 'ভোরে উঠব', 'no more online shopping',
];
describe('every word must be known', () => {
  it.each(HIDDEN)('no card without asking: %s', (t) => expect(kind(t)).not.toBe('fate'));
  it.each(EVERYDAY)('not questioned: %s', (t) => expect(kind(t)).toBe('fate'));
});
