import type { Strings } from '../../../shared/i18n';
import type { ShellId } from './server/rules';

export type ShellKey = ShellId;

export type Key =
  | 'pageTitle'
  | 'title'
  | 'plateNo'
  | 'langLabel'
  | 'byNight'
  | 'byDay'
  | 'mute'
  | 'platesLabel'
  | 'prev'
  | 'next'
  | 'credit'
  | 'worldLabel'
  | 'orangeOnly'
  | 'moreInks'
  | 'dhaka'
  | 'utc'
  | 'dayUnit'
  | 'firstAt'
  | 'firstIn'
  | 'nowAt'
  | 'nextIn'
  | 'allRound'
  | 'lastAt'
  | 'yoursIn'
  | 'youAreIn'
  | 'share'
  | 'order'
  | 'closed'
  | 'yours'
  | 'leaf'
  | 'slip'
  | 'slipShell'
  | 'slipZone'
  | 'slipMessage'
  | 'zoneOption'
  | 'opensAt'
  | 'opensRolled'
  | 'once'
  | 'place'
  | 'sending'
  | 'back'
  | 'opensIn'
  | 'opened'
  | 'whatNext'
  | 'unnumbered'
  | 'already'
  | 'stampNo'
  | 'watchOwn'
  | 'watchLast'
  | 'showTitle'
  | 'close'
  | 'again'
  | 'another'
  | 'showLabel'
  | 'waiting'
  | 'countMineOne'
  | 'countMine'
  | 'countOther'
  | 'countOtherOne'
  | 'countSampleMine'
  | 'countSample'
  | 'countNone'
  | 'countLost'
  | 'countLostMine'
  | 'countApart'
  | 'yourLine'
  | 'busy'
  | 'remind'
  | 'remindLabel'
  | 'google'
  | 'eventTitle'
  | 'eventNote'
  | 'sharePlate'
  | 'shareSky'
  | 'sheetLabel'
  | 'printing'
  | 'send'
  | 'save'
  | 'sendFailed'
  | 'cardTitle'
  | 'cardOpens'
  | 'cardDate'
  | 'cardInvite'
  | 'cardClosed'
  | 'shareText'
  | 'shareTextAfter'
  | 'shareTextClosed'
  | 'allPast'
  | 'watchAll'
  | 'rehearsal'
  | 'rehearsalNote'
  | 'rehearsalCount'
  | 'cardFailed'
  | 'retry'
  | 'noLine'
  | ShellKey
  | `${ShellKey}Note`;

export const strings: Strings<Key> = {
  en: {
    pageTitle: 'One Global Firework',
    title: 'One Global Firework',
    plateNo: 'No.',
    langLabel: 'Language',
    byNight: 'By night',
    byDay: 'By day',
    mute: 'Mute sound',
    platesLabel: 'Plates',
    prev: 'Previous plate',
    next: 'Next plate',
    credit: 'Design inspired by Jinta Hirayama’s fireworks catalogue, Yokohama, 1883. The drawings are ours.',
    worldLabel: 'The world line: where midnight is now',
    orangeOnly: 'Ember orange only, until midnight travels',
    moreInks: 'New inks join as midnight travels',
    dhaka: 'Dhaka',
    utc: 'UTC',
    dayUnit: 'd',
    firstAt: 'First midnight: {place} ({zone})',
    firstIn: 'It strikes in {time}',
    nowAt: 'Midnight in {place} ({zone})',
    nextIn: 'Next, {place} in {time}',
    allRound: 'Midnight has gone all the way round.',
    lastAt: 'Last of all came {place} ({zone})',
    yoursIn: 'Yours in {time}',
    youAreIn: 'You are in 2027',
    share: '{n} of {total} time zones in 2027',
    order: 'Order this shell',
    closed: 'The order book is closed',
    yours: 'Your plate',
    leaf: 'Leaf through the catalogue',
    slip: 'Order slip',
    slipShell: 'Shell',
    slipZone: 'Send it up at',
    slipMessage: 'Printed under it',
    zoneOption: '{place} ({zone})',
    opensAt: 'Opens at {place}’s midnight, in {time}.',
    opensRolled: 'Too late for {from}. It will open at {place}’s midnight, in {time}.',
    once: 'One order for each phone. It cannot be changed.',
    place: 'Place the order',
    sending: 'Sending to the catalogue desk…',
    back: 'Back to the plates',
    opensIn: '{place}’s midnight, in {time}',
    opened: 'Opened at {place}’s midnight',
    whatNext: 'At midnight this page becomes sky, and yours goes up with the others.',
    unnumbered: 'No number: the desk did not answer. It still opens, in your own sky.',
    already: 'This phone has ordered before. Here is that order.',
    stampNo: 'No.',
    watchOwn: 'Watch your sky',
    watchLast: 'Last sky: {place}',
    showTitle: '{place} · 2027',
    close: 'Close',
    again: 'Watch again',
    another: 'Other skies',
    showLabel: 'The sky at midnight',
    waiting: 'Opening the order book…',
    countMineOne: '1 firework for this midnight. It is yours.',
    countMine: '{n} fireworks for this midnight. Yours is one of them.',
    countOther: '{n} fireworks for this midnight.',
    countOtherOne: '1 firework for this midnight.',
    countSampleMine: '{n} fireworks, {shown} drawn here. Yours is one of them.',
    countSample: '{n} fireworks, {shown} drawn here.',
    countNone: 'No one ordered for this midnight. This one is from the catalogue.',
    countLost: 'The shared sky is out of reach. This one is from the catalogue.',
    countLostMine: 'In your own sky: the shared one is out of reach.',
    countApart: 'Yours goes up too, in your own sky.',
    busy: 'The order desk is full just now. Unnumbered: it opens in your own sky.',
    remind: 'Add to calendar',
    remindLabel: 'A reminder for your midnight',
    google: 'Google Calendar',
    eventTitle: 'Firework at {place}’s midnight',
    eventNote: 'Your shell goes up at this midnight. Open One Global Firework a few minutes before.',
    sharePlate: 'Send this plate',
    shareSky: 'Send your sky',
    sheetLabel: 'Your picture',
    printing: 'Printing your picture…',
    send: 'Send',
    save: 'Save picture',
    sendFailed: 'It would not send. Save the picture instead.',
    cardFailed: 'The picture could not be printed on this phone.',
    retry: 'Try again',
    cardTitle: 'One Global Firework',
    cardOpens: 'Opens at {place}’s midnight',
    cardDate: 'as 2026 turns into 2027',
    cardInvite: 'Order your own shell',
    cardClosed: 'Watch the skies again',
    shareText: 'My firework is ordered for {place}’s midnight. Order your own shell:',
    shareTextAfter: 'My firework went up at {place}’s midnight. Order your own shell:',
    shareTextClosed: 'My firework went up at {place}’s midnight. Watch the skies again:',
    allPast: 'Midnight has been round the whole world. The book is closed, the skies are still here.',
    watchAll: 'Watch the skies again',
    rehearsal: 'Rehearsal / মহড়া',
    rehearsalNote: 'Rehearsal: nothing is sent, and no number is given. Reload to start again.',
    rehearsalCount: 'Rehearsal. These shells are from the catalogue, not from anyone’s order.',
    yourLine: 'Yours',
    noLine: 'In your own sky',
    chrysanthemum: 'Chrysanthemum',
    chrysanthemumNote: 'Three crowns of petals, opening from the heart outwards.',
    willow: 'Willow',
    willowNote: 'Long boughs that rise, bend over and hang in the dark.',
    ring: 'Ring',
    ringNote: 'One clean circle of beads about a small flower.',
    twins: 'Twin Rings',
    twinsNote: 'Two hoops crossed, for two who watch together.',
    leaves: 'Falling Leaves',
    leavesNote: 'Loose leaves that drift down slowly on the night air.',
    comet: 'Comets',
    cometNote: 'Seven bright heads climbing, each trailing a broad tail.',
    seeds: 'Crackling Seed Heads',
    seedsNote: 'Small round clocks of seed that crack open one by one.',
    lantern: 'Sky Lantern',
    lanternNote: 'A daylight shell: a paper lantern let down on a silk parasol.',
  },
  bn: {
    pageTitle: 'এক পৃথিবী, এক আতশবাজি',
    title: 'এক পৃথিবী, এক আতশবাজি',
    plateNo: 'নং',
    langLabel: 'ভাষা',
    byNight: 'রাতে দেখুন',
    byDay: 'দিনে দেখুন',
    mute: 'শব্দ বন্ধ করুন',
    platesLabel: 'পাতা',
    prev: 'আগের পাতা',
    next: 'পরের পাতা',
    credit: 'নকশার অনুপ্রেরণা জিন্তা হিরায়ামার আতশবাজির ক্যাটালগ, ইয়োকোহামা, ১৮৮৩। ছবিগুলো আমাদের আঁকা।',
    worldLabel: 'বিশ্বরেখা: মাঝরাত এখন কোথায়',
    orangeOnly: 'মাঝরাত না এগোনো পর্যন্ত শুধু কমলা রং',
    moreInks: 'মাঝরাত এগোলে নতুন রং যোগ হয়',
    dhaka: 'ঢাকা',
    utc: 'ইউটিসি',
    dayUnit: ' দিন',
    firstAt: 'প্রথম মাঝরাত: {place} ({zone})',
    firstIn: 'বাজবে {time} পরে',
    nowAt: 'এখন মাঝরাত: {place} ({zone})',
    nextIn: 'এরপর {place}, {time} পরে',
    allRound: 'মাঝরাত পুরো পৃথিবী ঘুরে এসেছে।',
    lastAt: 'সবশেষে {place} ({zone})',
    yoursIn: 'আপনার আর {time} বাকি',
    youAreIn: 'আপনি এখন ২০২৭-এ',
    share: '{total}টির {n}টি টাইম জোন ২০২৭-এ',
    order: 'এই বাজি অর্ডার করুন',
    closed: 'অর্ডারের খাতা বন্ধ',
    yours: 'আপনার পাতা',
    leaf: 'ক্যাটালগ উল্টে দেখুন',
    slip: 'অর্ডার স্লিপ',
    slipShell: 'বাজি',
    slipZone: 'ফুটবে যেখানে',
    slipMessage: 'নিচে যা ছাপা হবে',
    zoneOption: '{place} ({zone})',
    opensAt: 'ফুটবে {place} সময় রাত ১২টায়, {time} পরে।',
    opensRolled: '{from}: দেরি হয়ে গেছে। ফুটবে {place} সময় রাত ১২টায়, {time} পরে।',
    once: 'এক ফোনে একটাই অর্ডার। পরে বদলানো যায় না।',
    place: 'অর্ডার দিন',
    sending: 'ক্যাটালগ দপ্তরে পাঠানো হচ্ছে…',
    back: 'পাতায় ফিরুন',
    opensIn: '{place} সময় রাত ১২টা, {time} পরে',
    opened: 'ফুটেছে {place} সময় রাত ১২টায়',
    whatNext: 'মাঝরাতে এই পাতা আকাশ হবে, সবার সঙ্গে আপনার বাজিও উঠবে।',
    unnumbered: 'দপ্তর সাড়া দেয়নি, তাই নম্বর নেই। তবু ফুটবে, আপনার নিজের আকাশে।',
    already: 'এই ফোন থেকে আগেই অর্ডার হয়েছে। এই সেটা।',
    stampNo: 'নং',
    watchOwn: 'আপনার আকাশ দেখুন',
    watchLast: 'শেষ আকাশ: {place}',
    showTitle: '{place} · ২০২৭',
    close: 'বন্ধ করুন',
    again: 'আবার দেখুন',
    another: 'অন্য মাঝরাত',
    showLabel: 'মাঝরাতের আকাশ',
    waiting: 'অর্ডারের খাতা খোলা হচ্ছে…',
    countMineOne: 'এই মাঝরাতে ১টি বাজি। সেটি আপনার।',
    countMine: 'এই মাঝরাতে {n}টি বাজি। তার একটি আপনার।',
    countOther: 'এই মাঝরাতে {n}টি বাজি।',
    countOtherOne: 'এই মাঝরাতে ১টি বাজি।',
    countSampleMine: '{n}টি বাজি, এখানে {shown}টি। তার একটি আপনার।',
    countSample: '{n}টি বাজি, এখানে আঁকা {shown}টি।',
    countNone: 'এই মাঝরাতে কেউ অর্ডার দেয়নি। এটি ক্যাটালগ থেকে।',
    countLost: 'সবার আকাশে পৌঁছানো গেল না। এটি ক্যাটালগ থেকে।',
    countLostMine: 'আপনার নিজের আকাশে: সবার আকাশে পৌঁছানো গেল না।',
    countApart: 'আপনার বাজিও উঠবে, আপনার নিজের আকাশে।',
    busy: 'অর্ডার দপ্তরে এখন খুব ভিড়। নম্বর ছাড়াই থাকল: ফুটবে আপনার নিজের আকাশে।',
    remind: 'ক্যালেন্ডারে রাখুন',
    remindLabel: 'আপনার মাঝরাতের রিমাইন্ডার',
    google: 'গুগল ক্যালেন্ডার',
    eventTitle: 'আতশবাজি: {place} সময় রাত ১২টা',
    eventNote: 'এই মাঝরাতে আপনার বাজি উঠবে। কয়েক মিনিট আগে ‘এক পৃথিবী, এক আতশবাজি’ পাতাটি খুলে রাখুন।',
    sharePlate: 'পাতাটি পাঠান',
    shareSky: 'আপনার আকাশ পাঠান',
    sheetLabel: 'আপনার ছবি',
    printing: 'আপনার ছবি ছাপা হচ্ছে…',
    send: 'পাঠান',
    save: 'ছবি রেখে দিন',
    sendFailed: 'পাঠানো গেল না। ছবিটি রেখে দিন।',
    cardFailed: 'এই ফোনে ছবিটি ছাপা গেল না।',
    retry: 'আবার চেষ্টা করুন',
    cardTitle: 'এক পৃথিবী, এক আতশবাজি',
    cardOpens: 'ফুটবে {place} সময় রাত ১২টায়',
    cardDate: '২০২৬ পেরিয়ে ২০২৭-এ পা রাখার রাতে',
    cardInvite: 'আপনার বাজিটিও অর্ডার করুন',
    cardClosed: 'মাঝরাতের আকাশগুলো আবার দেখুন',
    shareText: '{place} সময় রাত ১২টায় আমার বাজি ফুটবে। আপনার বাজিটিও অর্ডার করুন:',
    shareTextAfter: '{place} সময় রাত ১২টায় আমার বাজি ফুটেছে। আপনার বাজিটিও অর্ডার করুন:',
    shareTextClosed: '{place} সময় রাত ১২টায় আমার বাজি ফুটেছে। আকাশগুলো আবার দেখুন:',
    allPast: 'মাঝরাত গোটা পৃথিবী ঘুরে এসেছে। খাতা বন্ধ, তবে আকাশগুলো রয়ে গেছে।',
    watchAll: 'আকাশগুলো আবার দেখুন',
    rehearsal: 'Rehearsal / মহড়া',
    rehearsalNote: 'মহড়া: কিছুই পাঠানো হয় না, নম্বরও মেলে না। আবার শুরু করতে পাতাটি রিলোড করুন।',
    rehearsalCount: 'মহড়া। এই বাজিগুলো ক্যাটালগের, কারও অর্ডার নয়।',
    yourLine: 'আপনার',
    noLine: 'আপনার নিজের আকাশে',
    chrysanthemum: 'চন্দ্রমল্লিকা',
    chrysanthemumNote: 'তিন স্তরের পাপড়ি, মাঝখান থেকে বাইরের দিকে ফোটে।',
    willow: 'বটের ঝুরি',
    willowNote: 'লম্বা ডাল উপরে উঠে নুয়ে পড়ে, আঁধারে ঝুলে থাকে।',
    ring: 'বলয়',
    ringNote: 'ছোট্ট একটি ফুল ঘিরে পুঁতির একটি গোল মালা।',
    twins: 'জোড়া বলয়',
    twinsNote: 'আড়াআড়ি দুটি চক্র, একসাথে দেখছেন যে দুজন, তাঁদের জন্য।',
    leaves: 'ঝরা পাতা',
    leavesNote: 'খসে পড়া পাতা রাতের হাওয়ায় ধীরে ধীরে নেমে আসে।',
    comet: 'ধূমকেতু',
    cometNote: 'সাতটি উজ্জ্বল মাথা উপরে ওঠে, পেছনে চওড়া লেজ।',
    seeds: 'পটপটে বীজ',
    seedsNote: 'ছোট গোল বীজের থোকা, একে একে ফট করে ফাটে।',
    lantern: 'ফানুস',
    lanternNote: 'দিনের বাজি: রেশমি ছাতায় ঝুলে নেমে আসা কাগজের ফানুস।',
  },
};
