import type { Strings } from '../../../shared/i18n';

export type Key =
  | 'pageTitle'
  | 'title'
  | 'judgeNote'
  | 'charge'
  | 'confess'
  | 'sceneLabel'
  | 'accusedLabel'
  | 'langLabel'
  | 'mute'
  | 'writeLabel'
  | 'placeholder'
  | 'paper'
  | 'examplesLabel'
  | 'example1'
  | 'example2'
  | 'example3'
  | 'didIt'
  | 'heavy'
  | 'empty'
  | 'caseNo'
  | 'against'
  | 'psst1'
  | 'psst2'
  | 'psst3'
  | 'skip'
  | 'guilty'
  | 'sentenceLabel'
  | 'again'
  | 'share'
  | 'save'
  | 'invite'
  | 'seriousTitle'
  | 'goBack'
  | 'sue'
  | 'orSue'
  | 'sueElse'
  | 'ownCrime'
  | 'failed';

export const strings: Strings<Key> = {
  en: {
    pageTitle: '2026 on Trial',
    title: '2026 on Trial',
    judgeNote: 'he has already made up his mind',
    charge: 'You are the accused. The charge: whatever you did in 2026.',
    confess: 'Confess',
    sceneLabel: 'Pastel sketch of an enormous, disapproving judge with a gavel, seen from below',
    accusedLabel: 'A small, worried accused sitting in the witness box',
    langLabel: 'Language',
    mute: 'Mute sound',
    writeLabel: 'What did you do in 2026?',
    placeholder: 'I, the accused, …',
    paper: 'running out of paper…',
    examplesLabel: 'or borrow a crime:',
    example1: 'I paid for the gym and never went',
    example2: 'I slept at 4am all year',
    example3: 'I left my friends on seen',
    didIt: 'I did it',
    heavy: 'This court only handles small crimes. If something is really hurting you, please tell someone you trust.',
    empty: 'A blank page? The court cannot read silence.',
    caseNo: 'Case No.',
    against: 'The People versus you, for',
    psst1: 'psst… did you hear?',
    psst2: 'hmm.',
    psst3: 'I knew it!',
    skip: 'skip to the verdict',
    guilty: 'GUILTY',
    sentenceLabel: 'Sentence',
    again: 'Confess another',
    share: 'Share the verdict',
    save: 'Save the picture',
    invite: 'What did you do in 2026?',
    seriousTitle: 'The judge has put the gavel down.',
    goBack: 'Go back',
    sue: 'Sue a friend',
    orSue: 'or sue a friend',
    sueElse: 'Sue someone else',
    ownCrime: 'Confess your own',
    failed: 'The clerk dropped the file. Try once more.',
  },
  bn: {
    pageTitle: 'কাঠগড়ায় ২০২৬',
    title: 'কাঠগড়ায় ২০২৬',
    judgeNote: 'রায় উনি আগেই ঠিক করে ফেলেছেন',
    charge: 'আসামি আপনি। অভিযোগ: ২০২৬ সালে যা যা করেছেন।',
    confess: 'দোষ স্বীকার করুন',
    sceneLabel: 'নিচ থেকে দেখা হাতুড়ি হাতে এক বিশাল, বিরক্ত বিচারকের প্যাস্টেল স্কেচ',
    accusedLabel: 'কাঠগড়ায় বসা ছোট্ট, ভয় পাওয়া আসামি',
    langLabel: 'ভাষা',
    mute: 'শব্দ বন্ধ করুন',
    writeLabel: '২০২৬ সালে কী করেছেন?',
    placeholder: 'আমি, আসামি, …',
    paper: 'কাগজ ফুরিয়ে আসছে…',
    examplesLabel: 'অথবা একটা দোষ ধার নিন:',
    example1: 'জিমে টাকা দিয়ে একদিনও যাইনি',
    example2: 'সারা বছর রাত ৪টায় ঘুমিয়েছি',
    example3: 'বন্ধুদের মেসেজ সিন করে রেখে দিয়েছি',
    didIt: 'হ্যাঁ, আমিই করেছি',
    heavy: 'এই আদালত শুধু ছোটখাটো দোষের বিচার করে। কিছু যদি সত্যিই কষ্ট দেয়, ভরসার কাউকে বলুন।',
    empty: 'সাদা কাগজ? আদালত নীরবতা পড়তে পারে না।',
    caseNo: 'মামলা নং',
    against: 'রাষ্ট্র বনাম আপনি। অভিযোগ:',
    psst1: 'শুনেছেন কাণ্ডটা?',
    psst2: 'হুম।',
    psst3: 'আমি জানতাম!',
    skip: 'সোজা রায়ে যান',
    guilty: 'দোষী',
    sentenceLabel: 'সাজা',
    again: 'আরেকটা দোষ স্বীকার করুন',
    share: 'রায়টা শেয়ার করুন',
    save: 'ছবিটা সেভ করুন',
    invite: '২০২৬ সালে আপনি কী করেছেন?',
    seriousTitle: 'বিচারক হাতুড়ি নামিয়ে রেখেছেন।',
    goBack: 'ফিরে যান',
    sue: 'বন্ধুর নামে মামলা করুন',
    orSue: 'অথবা বন্ধুর নামে মামলা করুন',
    sueElse: 'আরেকজনের নামে মামলা করুন',
    ownCrime: 'নিজের দোষ স্বীকার করুন',
    failed: 'পেশকারের হাত থেকে ফাইল পড়ে গেছে। আরেকবার চেষ্টা করুন।',
  },
};
