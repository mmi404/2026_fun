import type { Strings } from '../../../shared/i18n';

export type Key =
  | 'title'
  | 'opening'
  | 'born'
  | 'died'
  | 'cause'
  | 'survived'
  | 'arrange'
  | 'ornament'
  | 'soundOn'
  | 'soundOff'
  | 'particulars'
  | 'label'
  | 'examples'
  | 'proceed'
  | 'needWords'
  | 'firstOnly'
  | 'tooLong'
  | 'heavier'
  | 'back'
  | 'askText'
  | 'askNote'
  | 'askOrdinary'
  | 'askHeavy'
  | 'again'
  | 'rewrite'
  | 'send'
  | 'savePicture'
  | 'copyLink'
  | 'copied'
  | 'saved'
  | 'savedCopied'
  | 'invited'
  | 'shareText'
  | 'own'
  | 'broken'
  | 'lay'
  | 'chooseTitle'
  | 'chooseFlower'
  | 'chooseWords'
  | 'layIt'
  | 'layPrivately'
  | 'privateNote'
  | 'privateLaid'
  | 'noneYet'
  | 'noneOwner'
  | 'unseen'
  | 'sentOne'
  | 'sentMany'
  | 'bookTitle'
  | 'more'
  | 'earlier'
  | 'earlierTitle'
  | 'keptHere'
  | 'seasonBefore'
  | 'seasonEighth'
  | 'seasonTwelfth'
  | 'seasonAfter';

export const strings: Strings<Key> = {
  en: {
    title: 'Resolution Funeral',
    opening: 'In Affectionate Remembrance of',
    born: 'Born',
    died: 'Died',
    cause: 'Cause of death',
    survived: 'Survived by',
    arrange: 'Arrange a funeral',
    ornament: 'Raised ornament: a weeping willow over an urn, with an hourglass and a stopped alarm clock',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    particulars: 'Particulars of the deceased',
    label: 'The resolution',
    examples: 'Recently departed',
    proceed: 'Make the arrangements',
    needWords: 'There is nothing to remember yet. Write one thing you meant to do.',
    firstOnly: 'Only the first 80 letters will be engraved.',
    tooLong: 'That is more than a card can hold. Please shorten it.',
    heavier: 'If it is something heavier than a resolution, please tell someone you trust.',
    back: 'Return',
    askText: 'Before we go on: is this an ordinary resolution, or is it something heavier?',
    askNote: 'Either answer is all right.',
    askOrdinary: 'An ordinary one',
    askHeavy: 'Something heavier',
    again: 'Bury another',
    rewrite: 'Write something else',
    send: 'Send the announcement',
    savePicture: 'Save card',
    copyLink: 'Copy link',
    copied: 'The link has been copied.',
    saved: 'The card has been saved.',
    savedCopied: 'The card has been saved and the link copied.',
    invited: 'You are invited to the funeral of',
    shareText: 'You are invited to a funeral.',
    own: 'Arrange one of your own',
    broken: 'This link does not lead to a card we can show. You are welcome to arrange one of your own.',
    lay: 'Lay a flower',
    chooseTitle: 'With sympathy',
    chooseFlower: 'The flower',
    chooseWords: 'The words',
    layIt: 'Lay it on the card',
    layPrivately: 'Lay it in private',
    privateNote: 'The florist cannot be reached. A flower laid now stays on this phone and is not delivered.',
    privateLaid: 'Laid in private. It has not been delivered.',
    noneYet: 'No flowers yet. Yours would be the first.',
    noneOwner: 'No flowers yet. They are expected.',
    unseen: 'The flowers cannot be seen just now.',
    sentOne: '1 flower has been sent. See it',
    sentMany: '{n} flowers have been sent. See them',
    bookTitle: 'Flowers received',
    more: 'and {n} more, equally sincere',
    earlier: 'Your earlier cards ({n})',
    earlierTitle: 'Previously departed',
    keptHere: 'These are kept on this phone only.',
    seasonBefore: 'Should yours not last, bring it back.',
    seasonEighth: 'A week gone. If yours went with it, bring it back.',
    seasonTwelfth: 'Many are lost about now. Bring yours back to us.',
    seasonAfter: 'If one has since passed, you may still bring it.',
  },
  bn: {
    title: 'সংকল্পের শেষ বিদায়',
    opening: 'সশ্রদ্ধ স্মরণে',
    born: 'জন্ম',
    died: 'প্রয়াণ',
    cause: 'প্রয়াণের কারণ',
    survived: 'রেখে গেল',
    arrange: 'শেষ বিদায়ের আয়োজন করুন',
    ornament: 'ফুটিয়ে তোলা উঁচু নকশা: ভস্মাধারের ওপর ঝুঁকে থাকা উইলো গাছ, পাশে বালুঘড়ি আর থেমে যাওয়া অ্যালার্ম ঘড়ি',
    soundOn: 'আওয়াজ চালু',
    soundOff: 'আওয়াজ বন্ধ',
    particulars: 'প্রয়াত সংকল্পের বিবরণ',
    label: 'সংকল্পটি',
    examples: 'সম্প্রতি যারা বিদায় নিয়েছে',
    proceed: 'আয়োজন শুরু করুন',
    needWords: 'এখনও স্মরণ করার মতো কিছু নেই। যা করবেন ভেবেছিলেন, তার একটি লিখুন।',
    firstOnly: 'কার্ডে কেবল প্রথম ৮০টি অক্ষর খোদাই করা হবে।',
    tooLong: 'একটি কার্ডে এত কথা ধরে না। অনুগ্রহ করে একটু ছোট করুন।',
    heavier: 'বিষয়টা যদি সংকল্পের চেয়ে ভারী কিছু হয়, বিশ্বাস করেন এমন কাউকে জানান।',
    back: 'ফিরে যান',
    askText: 'এগোনোর আগে একটি কথা: এটি কি সাধারণ কোনো সংকল্প, নাকি আরও ভারী কিছু?',
    askNote: 'যে উত্তরই দিন, কোনো অসুবিধা নেই।',
    askOrdinary: 'সাধারণ সংকল্প',
    askHeavy: 'আরও ভারী কিছু',
    again: 'আরও একটিকে বিদায় দিন',
    rewrite: 'অন্য কিছু লিখুন',
    send: 'বিদায়ের খবর পাঠান',
    savePicture: 'কার্ড রাখুন',
    copyLink: 'লিংক কপি',
    copied: 'লিংকটি কপি করা হয়েছে।',
    saved: 'কার্ডটি সংরক্ষণ করা হয়েছে।',
    savedCopied: 'কার্ডটি সংরক্ষণ ও লিংকটি কপি করা হয়েছে।',
    invited: 'শেষ বিদায়ে আপনাকে সবিনয় আমন্ত্রণ',
    shareText: 'একটি শেষ বিদায়ে আপনাকে সবিনয় আমন্ত্রণ।',
    own: 'নিজের একটি আয়োজন করুন',
    broken: 'এই লিংকে দেখানোর মতো কোনো কার্ড পাওয়া যায়নি। চাইলে আপনি নিজেও একটি আয়োজন করতে পারেন।',
    lay: 'একটি ফুল দিন',
    chooseTitle: 'গভীর সমবেদনাসহ',
    chooseFlower: 'ফুল',
    chooseWords: 'দুটি কথা',
    layIt: 'কার্ডের ওপর রাখুন',
    layPrivately: 'নিভৃতে রাখুন',
    privateNote: 'ফুলের দোকানের সঙ্গে যোগাযোগ হচ্ছে না। এখন রাখা ফুল এই ফোনেই থাকবে, কারও কাছে পৌঁছাবে না।',
    privateLaid: 'নিভৃতে রাখা হলো। এটি পৌঁছে দেওয়া হয়নি।',
    noneYet: 'এখনও কোনো ফুল আসেনি। আপনারটিই হবে প্রথম।',
    noneOwner: 'এখনও কোনো ফুল আসেনি। আসবে বলে আশা করা হচ্ছে।',
    unseen: 'ফুলগুলো এই মুহূর্তে দেখানো যাচ্ছে না।',
    sentOne: '১টি ফুল এসেছে। দেখুন',
    sentMany: '{n}টি ফুল এসেছে। দেখুন',
    bookTitle: 'যেসব ফুল এসেছে',
    more: 'আরও {n}টি, সমান আন্তরিক',
    earlier: 'আপনার আগের কার্ড ({n})',
    earlierTitle: 'যারা আগেই বিদায় নিয়েছে',
    keptHere: 'এগুলো কেবল এই ফোনেই রাখা আছে।',
    seasonBefore: 'টিকে না থাকলে এখানে ফিরিয়ে আনুন।',
    seasonEighth: 'এক সপ্তাহ গেল। আপনারটিও গিয়ে থাকলে নিয়ে আসুন।',
    seasonTwelfth: 'এ সময় অনেকেই বিদায় নেয়। গিয়ে থাকলে নিয়ে আসুন।',
    seasonAfter: 'পরে কোনোটি গিয়ে থাকলেও তাকে আনতে পারেন।',
  },
};

/** Offered on the form; a tap fills the blank. None of them may need the question. */
export const EXAMPLES: Record<'en' | 'bn', readonly string[]> = {
  en: ['Go to the gym, properly this time', 'Sleep before midnight', 'Reply to every email the same day'],
  bn: ['এবার সত্যিই জিমে যাব', 'রাত বারোটার আগে ঘুমাব', 'সব ইমেইলের উত্তর সেদিনই দেব'],
};
