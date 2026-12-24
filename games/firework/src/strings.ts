import type { Strings } from '../../../shared/i18n';

export type ShellKey =
  | 'chrysanthemum'
  | 'willow'
  | 'ring'
  | 'twins'
  | 'leaves'
  | 'comet'
  | 'seeds'
  | 'lantern';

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
    credit: 'নকশার প্রেরণা জিন্তা হিরায়ামার আতশবাজির ক্যাটালগ, ইয়োকোহামা, ১৮৮৩। ছবিগুলো আমাদের আঁকা।',
    worldLabel: 'বিশ্বরেখা: মাঝরাত এখন কোথায়',
    orangeOnly: 'মাঝরাত না এগোনো পর্যন্ত শুধু কমলা',
    moreInks: 'মাঝরাত এগোলে নতুন রং যোগ হয়',
    dhaka: 'ঢাকা',
    utc: 'ইউটিসি',
    dayUnit: ' দিন',
    firstAt: 'প্রথম মাঝরাত: {place} ({zone})',
    firstIn: 'বাজবে {time} পরে',
    nowAt: 'মাঝরাত এখন {place} ({zone})',
    nextIn: 'এরপর {place}, {time} পরে',
    allRound: 'মাঝরাত পুরো পৃথিবী ঘুরে এসেছে।',
    lastAt: 'সবশেষে {place} ({zone})',
    yoursIn: 'আপনার {time} বাকি',
    youAreIn: 'আপনি এখন ২০২৭-এ',
    share: '২০২৭-এ {total}টির {n}টি অঞ্চল',
    chrysanthemum: 'চন্দ্রমল্লিকা',
    chrysanthemumNote: 'তিন স্তরের পাপড়ি, মাঝখান থেকে বাইরের দিকে ফোটে।',
    willow: 'বটের ঝুরি',
    willowNote: 'লম্বা ডাল উপরে উঠে নুয়ে পড়ে, আঁধারে ঝুলে থাকে।',
    ring: 'বলয়',
    ringNote: 'ছোট্ট একটি ফুল ঘিরে পুঁতির একটি গোল মালা।',
    twins: 'জোড়া বলয়',
    twinsNote: 'আড়াআড়ি দুটি চক্র, যে দুজন একসাথে দেখে তাদের জন্য।',
    leaves: 'ঝরা পাতা',
    leavesNote: 'আলগা পাতারা রাতের হাওয়ায় ধীরে ধীরে নেমে আসে।',
    comet: 'ধূমকেতু',
    cometNote: 'সাতটি উজ্জ্বল মাথা উপরে ওঠে, পেছনে চওড়া লেজ।',
    seeds: 'ফটফটে বীজ',
    seedsNote: 'ছোট গোল বীজের থোকা, একে একে ফট করে খোলে।',
    lantern: 'ফানুস',
    lanternNote: 'দিনের বাজি: রেশমি ছাতায় ঝুলে নেমে আসা কাগজের ফানুস।',
  },
};
