/** The preset messages. Each language has its own wording, not a translation word for word. */
import type { Lang } from '../../../shared/i18n';
import type { MessageId } from './server/rules';

export const messages: Record<Lang, Record<MessageId, string>> = {
  en: {
    sleep: 'Finally sleeping early.',
    madeit: 'We made it. Somehow.',
    absent: 'For the one who isn’t here.',
    calendar: 'Same me, new calendar.',
    mother: 'Go on, ring your mother.',
    gentle: '2027, be gentle with us.',
    friends: 'Still friends. Good.',
    inbox: 'The inbox can wait. Tea first.',
    longway: 'To the long way home.',
    plant: 'I kept the plant alive!',
    seat: 'Save me a seat.',
    stayed: 'Thank you for staying.',
  },
  bn: {
    sleep: 'এবার আগে ঘুমাবই, পাক্কা।',
    madeit: 'টিকে গেছি, কীভাবে যেন!',
    absent: 'যে আজ পাশে নেই, তার জন্য।',
    calendar: 'ক্যালেন্ডার নতুন, আমি সেই আগেরই।',
    mother: 'মাকে একটা ফোন দিও।',
    gentle: '২০২৭, একটু আস্তে ধীরে, প্লিজ।',
    friends: 'এখনও বন্ধু আছি, এটাই অনেক।',
    inbox: 'ইনবক্স থাকুক, আগে চা।',
    longway: 'ঘুরপথে বাড়ি ফেরার নামে।',
    plant: 'গাছটা কিন্তু বেঁচে আছে!',
    seat: 'আমার জন্য একটু জায়গা রেখো।',
    stayed: 'থেকে গেছ বলে ভালো লাগে।',
  },
};
