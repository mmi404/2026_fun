import { describe, expect, it } from 'vitest';
import { seriousText } from './serious';

describe('threats and harassment never become a summons', () => {
  it.each([
    'I will kill you', "I'll kill u", 'go die', 'you should die', 'kys', 'he deserves to die', 'i will leak your photos',
    'send nudes', 'sent me nudes without asking', 'I know where you live', 'watch your back', 'I will beat you up',
    'তুই মরে যা', 'তোকে মেরে ফেলব', 'মেরে ফেলবো তোকে', 'তোর লাশ ফেলব', 'তোর ছবি ভাইরাল করে দেব', 'তোকে দেখে নেব', 'ওকে খুন করব',
    'tore mere felbo', 'tor lash felbo', 'moira ja', 'tor chobi viral kore dibo', 'beats his wife', 'you should kill yourself',
  ])('refused: %s', (text) => {
    expect(seriousText(text)).toBeDefined();
    expect(seriousText('Rafi', '', text)).toBeDefined();
  });

  it.each([
    'never pays for tea', 'killed our group chat', 'beats me at ludo every time', 'dies in the first round of PUBG',
    'is always late', 'would die for biryani', 'posts blurry photos of us', 'shares memes at 3am', 'burnt the rice twice',
    'চা খেয়ে বিল দেয় না', 'আড্ডা মারে কিন্তু কাজ করে না', 'আমার ভাত খেয়ে ফেলেছে', 'সিরিয়ালের শেষটা বলে দিয়েছে', 'ফোন রেখে দেয় মাঝপথে',
    'মেসেজ দেখে রিপ্লাই দেয় না', 'গ্রুপের বাজে ছবি পোস্ট করে', 'আমার চার্জার মেরে দিয়েছে', 'সব মিষ্টি খেয়ে ফেলেছে',
    'amar charger mere diyeche', 'cha kheye bill dey na',
  ])('still a joke: %s', (text) => expect(seriousText(text)).toBeUndefined());
});
