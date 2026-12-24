import type { Lang } from '../../../../shared/i18n';
import type { Category } from './categories';

/** cause of death (56), epitaph (90), survived by (64 characters at most). */
export type Lines = readonly [string, string, string];
export type Entry = Record<Lang, Lines> & { hint?: string };

/**
 * Ids are the category and the 1-based position: "gym-2". Links carry them, so after the first
 * release only append; never reorder or delete.
 *
 * An entry with a `hint` states a particular fact and is used only when the resolution mentions it.
 * One without is general: it must read as true for any resolution in its category.
 * Never name a weekday or count days: the date is chosen separately.
 */
const e = (en: Lines, bn: Lines, hint?: string): Entry => ({ en, bn, hint });

export const BANK: Record<Category, readonly Entry[]> = {
  gym: [
    e(
      ['Took one wrong turn, towards the tea stall', 'It set out with great purpose and came home with a warm paratha.', 'one pair of shoes, very clean'],
      ['ভুল মোড় নিয়ে চায়ের দোকানে', 'দৃঢ় পায়ে বেরিয়েছিল। ফিরেছিল গরম পরোটা হাতে।', 'একজোড়া জুতা, এখনও ঝকঝকে'],
      'run,running,jog,jogging,marathon,walk,walking,দৌড়,হাঁট,dour,hata,hatte',
    ),
    e(
      ['Complications arising from the monthly fee', 'Paid in full. Attended in part. Remembered at every bank statement.', 'a membership card, still active'],
      ['মাসিক ফি সংক্রান্ত জটিলতা', 'টাকা দেওয়া হয়েছিল পুরোটা, যাওয়া হয়েছিল সামান্য। প্রতি মাসে তাকে মনে পড়বে।', 'একটি মেম্বারশিপ কার্ড, এখনও সচল'],
      'gym,membership,admission,jim,জিম',
    ),
    e(
      ['A mat unrolled and never again troubled', 'It reached for its toes and, being patient, is reaching still.', 'one mat, rolled, behind the door'],
      ['ম্যাট পাতা হয়েছিল, তারপর আর বিরক্ত করা হয়নি', 'পায়ের আঙুল ছুঁতে চেয়েছিল। ধৈর্যশীল ছিল, হয়তো এখনও চেষ্টা করছে।', 'দরজার পেছনে গুটিয়ে রাখা একটি ম্যাট'],
      'yoga,ইয়োগা,যোগব্যায়াম',
    ),
    e(
      ['Sudden exposure to leg day', 'It went bravely into the second set and was carried home on the stairs.', 'a protein tub, three quarters full'],
      ['দ্বিতীয় দিনের গা-ব্যথা', 'বীরের মতো শুরু করেছিল। ফিরতে হলো সিঁড়িতে, অন্যের কাঁধে।', 'ব্যথানাশক মলমের একটি টিউব'],
      'weights,lift,abs,squat,gym,workout,jim,জিম,ওয়ার্কআউট',
    ),
    e(
      ['Postponed until the weather improved', 'The weather did improve. We did not like to mention it.', 'sportswear, now worn chiefly for naps'],
      ['ভালো আবহাওয়ার অপেক্ষায় স্থগিত', 'আবহাওয়া পরে ভালো হয়েছিল। কথাটা কেউ আর তোলেনি।', 'খেলার পোশাক, এখন যা পরে ঘুমানো হয়'],
    ),
    e(
      ['A rest day that was never followed by another day', 'It only meant to sit for a moment. It was such a good chair.', 'a water bottle of great promise'],
      ['একদিনের বিশ্রাম, যা আর শেষ হয়নি', 'একটু বসতে চেয়েছিল শুধু। চেয়ারটা বড় ভালো ছিল।', 'বড় সম্ভাবনাময় একটি পানির বোতল'],
    ),
    e(
      ['Searching for the other sock', 'It was ready in every respect but one. It is under the bed, resting.', 'one sock, widowed'],
      ['অন্য মোজাটা খুঁজতে গিয়ে', 'সবই তৈরি ছিল, একটা জিনিস ছাড়া। সেটা খাটের নিচে, বিশ্রামে।', 'সঙ্গীহারা একটি মোজা'],
    ),
    e(
      ['Held back until the right playlist was ready', 'It spent the whole hour choosing the music. The music was superb.', 'a playlist of great courage'],
      ['ঠিকঠাক প্লেলিস্টের অপেক্ষায়', 'পুরো সময়টা গান বাছতেই গেল। গানগুলো অবশ্য দারুণ ছিল।', 'বীররসে ভরা একটি প্লেলিস্ট'],
    ),
  ],
  sleep: [
    e(
      ['A short rest of the eyes, after the alarm', 'It saw one sunrise, and spoke of it often.', 'the snooze button, in excellent health'],
      ['অ্যালার্মের পর চোখের সামান্য বিশ্রাম', 'একবার সূর্যোদয় দেখেছিল, সে গল্প প্রায়ই করত।', 'স্নুজ বোতাম, সম্পূর্ণ সুস্থ অবস্থায়'],
      'wake,waking,early,alarm,5am,6am,4am,morning,ভোর,সকাল,উঠ,ওঠ,uthbo,vor,bhore',
    ),
    e(
      ['One more episode', 'It meant to be in bed by eleven. It was in bed by eleven, wide awake.', 'a glowing screen under a quilt'],
      ['আর মাত্র একটা পর্ব', 'এগারোটায় বিছানায় যাওয়ার কথা ছিল। গিয়েছিলও। শুধু চোখ বোজেনি।', 'কাঁথার নিচে জ্বলজ্বলে একটি মোবাইল'],
      'sleep early,early sleep,bedtime,stay up,staying up,rat jaga,রাত,তাড়াতাড়ি ঘুম',
    ),
    e(
      ['Five more minutes, several times over', 'It asked for so little, and asked again, and asked again.', 'alarms at five, five past and ten past'],
      ['আর পাঁচ মিনিট, বেশ কয়েকবার', 'খুব অল্পই চেয়েছিল। তারপর আবার চেয়েছিল। তারপর আবার।', 'পাঁচটা, পাঁচটা পাঁচ আর পাঁচটা দশের অ্যালার্ম'],
      'alarm,snooze,wake,early,অ্যালার্ম,ভোর,উঠ,ওঠ,uthbo',
    ),
    e(
      ['A cold morning and a warm quilt', 'It did not lose the argument. It simply saw the other side.', 'one quilt, victorious'],
      ['কনকনে সকাল আর উষ্ণ লেপ', 'তর্কে হারেনি। শুধু অপর পক্ষের যুক্তিটা বুঝতে পেরেছিল।', 'একটি বিজয়ী লেপ'],
    ),
    e(
      ['Remembered something from 2014', 'It was nearly asleep when an old embarrassment called to pay its respects.', 'a ceiling, thoroughly studied'],
      ['২০১৪ সালের একটা কথা হঠাৎ মনে পড়ল', 'প্রায় ঘুমিয়েই পড়েছিল, এমন সময় পুরনো এক লজ্জা দেখা করতে এল।', 'খুঁটিয়ে দেখা একটি সিলিং ফ্যান'],
    ),
    e(
      ['A mosquito inside the net', 'It fought bravely until four, and was not itself in the morning.', 'the mosquito, well fed'],
      ['মশারির ভেতরে একটি মশা', 'ভোর চারটা পর্যন্ত বীরের মতো লড়েছিল। সকালে আর আগের মতো ছিল না।', 'মশাটি, ভরপেট'],
    ),
    e(
      ['The alarm was set for p.m.', 'Everything was in order. It will ring this evening, faithfully.', 'one loyal and punctual alarm'],
      ['অ্যালার্মে সকালের জায়গায় বিকেল দেওয়া ছিল', 'আয়োজনে কোনো ত্রুটি ছিল না। আজ বিকেলে সে ঠিকই বাজবে।', 'একটি বিশ্বস্ত ও সময়নিষ্ঠ অ্যালার্ম'],
      'alarm,wake,early,অ্যালার্ম,ভোর,উঠ,ওঠ,uthbo',
    ),
    e(
      ['Quietly, in its sleep', 'It went as it would have wished: without getting up.', 'good intentions for tomorrow night'],
      ['ঘুমের মধ্যেই, নিঃশব্দে', 'যেমনটা চাইত তেমনভাবেই গেল: বিছানা না ছেড়ে।', 'আগামী রাতের জন্য কিছু সদিচ্ছা'],
    ),
  ],
  study: [
    e(
      ['Syllabus found to be longer than described', 'It opened chapter one with a fresh highlighter. Chapter one is very bright.', 'eleven chapters, untouched'],
      ['সিলেবাস শোনার চেয়ে অনেক বড় বের হলো', 'নতুন হাইলাইটার দিয়ে প্রথম অধ্যায় খুলেছিল। প্রথম অধ্যায় এখন খুব রঙিন।', 'এগারোটি অস্পর্শিত অধ্যায়'],
      'exam,syllabus,semester,result,cgpa,gpa,chapter,পরীক্ষা,সিলেবাস,porikkha',
    ),
    e(
      ['Waiting for the night before', 'It always believed there was time. For a while it was right.', 'a routine drawn in four colours'],
      ['পরীক্ষার আগের রাতের অপেক্ষায়', 'বিশ্বাস করত, সময় এখনও আছে। কিছুদিন কথাটা সত্যিও ছিল।', 'চার রঙে আঁকা একটি রুটিন'],
      'exam,semester,admission,bcs,পরীক্ষা,বিসিএস,ভর্তি,porikkha',
    ),
    e(
      ['Said it would only check the class group', 'It read three hundred messages and learned that nobody was ready.', 'a borrowed note, never returned'],
      ['ক্লাসের গ্রুপটা একটু দেখতে গিয়ে', 'তিনশো মেসেজ পড়ে জানল, কেউই তৈরি নয়। বড় শান্তিতে চোখ বুজল।', 'ফেরত না দেওয়া একটি ধার করা নোট'],
      'class,college,university,varsity,school,assignment,lecture,ক্লাস,ভার্সিটি,কলেজ,স্কুল,অ্যাসাইনমেন্ট',
    ),
    e(
      ['Fatal tidying of the study table', 'The table has never looked better. It was all the poor thing managed.', 'one spotless table'],
      ['পড়ার টেবিল গোছাতে গিয়ে সব শক্তি শেষ', 'টেবিলটা আগে কখনও এত সুন্দর ছিল না। বেচারা এটুকুই পেরেছিল।', 'একটি ঝকঝকে টেবিল'],
    ),
    e(
      ['A short break of indefinite length', 'It went to fetch a glass of water, full of purpose, and was not seen again.', 'a bookmark on page three'],
      ['অনির্দিষ্টকালের ছোট্ট বিরতি', 'খুব দৃঢ় মনে এক গ্লাস পানি আনতে উঠেছিল। আর ফেরেনি।', 'তিন নম্বর পাতায় রাখা একটি বুকমার্ক'],
    ),
    e(
      ['Making the timetable took all its strength', 'It planned every hour with care, and rested before the first.', 'a timetable, beautifully ruled'],
      ['রুটিন বানাতেই সমস্ত শক্তি ফুরিয়ে গেল', 'প্রতিটি ঘণ্টা যত্ন করে ভাগ করেছিল। প্রথম ঘণ্টার আগে একটু জিরিয়ে নিচ্ছিল।', 'স্কেল টেনে বানানো একটি সুন্দর রুটিন'],
    ),
    e(
      ['It decided to begin properly from a round number', 'At 7:07 it chose to start at 7:30. At 7:34 it chose eight.', 'a pen with its cap still on'],
      ['ঘড়ির কাঁটা ঠিক ঘরে এলে শুরু হবে', 'সাতটা সাতে ঠিক হলো সাড়ে সাতটায়। সাতটা চৌত্রিশে ঠিক হলো আটটায়।', 'ঢাকনা না খোলা একটি কলম'],
    ),
    e(
      ['A video on how to study better', 'It learned seven excellent methods and was too tired to try one.', 'a method with a Japanese name'],
      ['কীভাবে ভালো পড়া যায়, সেই ভিডিও দেখতে গিয়ে', 'সাতটি চমৎকার পদ্ধতি শিখেছিল। একটাও চেষ্টা করার শক্তি আর ছিল না।', 'জাপানি নামের একটি পদ্ধতি'],
    ),
  ],
  money: [
    e(
      ['A discount too kind to refuse', 'It saved forty percent, on something it had no intention of buying.', 'a parcel, out for delivery'],
      ['এমন ছাড় ফেরানো অভদ্রতা হত', 'চল্লিশ শতাংশ বাঁচিয়েছিল, এমন জিনিসে যা কেনার কথাই ছিল না।', 'পথে থাকা একটি পার্সেল'],
      'shop,shopping,buy,buying,sale,daraz,cart,কেনাকাটা,শপিং,কিন',
    ),
    e(
      ['Delivery fee waived above a certain amount', 'It added one small thing to save the charge. Then one more.', 'a very full cart'],
      ['একটা সীমার ওপরে ডেলিভারি ফ্রি', 'ডেলিভারি চার্জ বাঁচাতে ছোট একটা জিনিস যোগ করেছিল। তারপর আরেকটা।', 'উপচে পড়া একটি কার্ট'],
      'shop,shopping,order,daraz,food,foodpanda,online,cart,অর্ডার,কেনা,কিন,শপিং',
    ),
    e(
      ['A wedding season', 'It held firm against every temptation except an invitation.', 'one new outfit, worn once'],
      ['বিয়ের মৌসুম', 'সব লোভ সামলেছিল। শুধু দাওয়াতের কার্ডটা সামলাতে পারেনি।', 'একবার পরা একটি নতুন পোশাক'],
      'save,saving,savings,money,টাকা,সঞ্চয়,জমা,taka,joma,sonchoy',
    ),
    e(
      ['Lent to a friend until next month', 'It was saving so well. Someone noticed.', 'a promise to return it, also resting'],
      ['আগামী মাসে ফেরত দেওয়ার শর্তে ধার', 'বেশ ভালোই জমছিল। একজন সেটা খেয়াল করে ফেলল।', 'ফেরত দেওয়ার প্রতিশ্রুতি, সেও শায়িত'],
      'save,saving,savings,money,টাকা,সঞ্চয়,জমা,taka,joma,sonchoy',
    ),
    e(
      ['An offer that ended at midnight', 'It had until midnight to think. It did not use the time.', 'a receipt, folded very small'],
      ['অফার শেষ রাত বারোটায়', 'ভাবার জন্য রাত বারোটা পর্যন্ত সময় ছিল। সময়টা কাজে লাগেনি।', 'খুব ছোট করে ভাঁজ করা একটি রসিদ'],
    ),
    e(
      ['The arrival of salary day', 'Born in the lean days of the month. It could not survive prosperity.', 'a balance best not discussed'],
      ['বেতনের দিনের আগমন', 'মাসের টানাটানির দিনে জন্ম। সচ্ছলতা সইল না।', 'যে ব্যালেন্সের কথা না তোলাই ভালো'],
    ),
    e(
      ['Somebody said, let us just go and look', 'It went only to look. It looked very hard at one thing, and paid for it.', 'a shopping bag, kept for reuse'],
      ['কেউ বলল, চল শুধু দেখে আসি', 'শুধু দেখতেই গিয়েছিল। একটা জিনিস খুব মন দিয়ে দেখে, দাম দিয়ে ফিরল।', 'পরে কাজে লাগবে বলে রাখা একটি ব্যাগ'],
    ),
    e(
      ['The bill arrived and it reached first', 'It died as it had not planned to: generous.', 'several grateful friends'],
      ['বিল আসতেই সবার আগে হাত বাড়াল', 'যেভাবে যাওয়ার কথা ছিল না সেভাবেই গেল: উদার হয়ে।', 'কয়েকজন কৃতজ্ঞ বন্ধু'],
    ),
  ],
  phone: [
    e(
      ['Fell into the reels and was not recovered', 'It only picked up the phone to check the time. It did not learn the time.', 'a thumb in perfect working order'],
      ['রিলের গভীরে তলিয়ে আর ওঠেনি', 'শুধু সময় দেখতে ফোনটা হাতে নিয়েছিল। সময়টা আর জানা হয়নি।', 'সম্পূর্ণ কর্মক্ষম একটি বুড়ো আঙুল'],
      'reel,shorts,tiktok,scroll,scrolling,instagram,facebook,রিল,স্ক্রল,টিকটক,ফেসবুক',
    ),
    e(
      ['Deleted the app, then found the website', 'It showed real courage for one whole afternoon.', 'the same app, reinstalled'],
      ['অ্যাপ মুছে ফেলার পর ওয়েবসাইট আবিষ্কার', 'পুরো একটা বিকেল সত্যিকারের সাহস দেখিয়েছিল।', 'আবার নামানো সেই একই অ্যাপ'],
      'facebook,fb,instagram,insta,tiktok,youtube,social media,snapchat,twitter,reddit,ফেসবুক,সোশ্যাল,ইনস্টা',
    ),
    e(
      ['Just one more match', 'It vowed to stop after a win. The win was a long time coming.', 'a charger, still warm'],
      ['শেষ একটা ম্যাচ', 'কথা ছিল জিতলেই উঠবে। জেতাটাই আসতে দেরি করল।', 'এখনও গরম একটি চার্জার'],
      'game,games,gaming,pubg,free fire,গেম,পাবজি,খেল',
    ),
    e(
      ['The next episode started by itself', 'It reached for the remote with all its strength. The titles were already rolling.', 'five seasons and a flat pillow'],
      ['পরের পর্ব নিজে থেকেই চালু হয়ে গেল', 'রিমোটের দিকে হাত বাড়িয়েছিল। ততক্ষণে গল্প শুরু হয়ে গেছে।', 'পাঁচটি সিজন আর একটি চ্যাপ্টা বালিশ'],
      'netflix,series,binge,episode,সিরিজ,নেটফ্লিক্স',
    ),
    e(
      ['A notification of no importance', 'It looked for one second. It was a very long second.', 'ninety-four unread messages'],
      ['একটি গুরুত্বহীন নোটিফিকেশন', 'মাত্র এক সেকেন্ডের জন্য তাকিয়েছিল। সেকেন্ডটা বেশ লম্বা ছিল।', 'চুরানব্বইটি না পড়া মেসেজ'],
    ),
    e(
      ['A cousin sent a very short video', 'It could not be rude to family. It was not rude to the next forty, either.', 'a cousin who has no idea'],
      ['এক কাজিন ছোট্ট একটা ভিডিও পাঠাল', 'আত্মীয়কে তো অবহেলা করা যায় না। পরের চল্লিশটাকেও করেনি।', 'কাজিনটি, যে কিছুই জানে না'],
    ),
    e(
      ['Checking whether the screen time had gone down', 'It opened the phone to admire its own success, and stayed for two hours.', 'a weekly report, not to be opened'],
      ['স্ক্রিন টাইম কমল কিনা দেখতে গিয়ে', 'নিজের সাফল্য দেখতে ফোন খুলেছিল। দুই ঘণ্টা থেকে গেল।', 'একটি সাপ্তাহিক রিপোর্ট, যা না খোলাই ভালো'],
    ),
    e(
      ['Took the phone along for only the bathroom', 'It was a short visit. Legs were numb before it was over.', 'a family waiting outside the door'],
      ['শুধু বাথরুম পর্যন্ত ফোনটা সঙ্গে নেওয়া', 'অল্প সময়ের ব্যাপার ছিল। উঠতে গিয়ে পায়ে ঝিঁঝি ধরে গেল।', 'দরজার বাইরে অপেক্ষমাণ পরিবার'],
    ),
  ],
  food: [
    e(
      ['A wedding invitation with kacchi', 'It was steadfast, and then the lid of the pot was lifted.', 'one borhani glass, empty'],
      ['কাচ্চিসহ একটি বিয়ের দাওয়াত', 'অটল ছিল। তারপর ডেগের ঢাকনাটা খোলা হল।', 'খালি একটি বোরহানির গ্লাস'],
      'biryani,biriyani,kacchi,junk,diet,fast food,বিরিয়ানি,কাচ্চি,ডায়েট',
    ),
    e(
      ['Somebody else ordered and there was plenty', 'It could refuse a menu. It could not refuse a shared plate.', 'the last fry, offered and accepted'],
      ['অন্য কেউ অর্ডার দিল, তাও আবার প্রচুর', 'মেনু ফেরাতে পারত। বাড়িয়ে দেওয়া প্লেট ফেরাতে পারেনি।', 'শেষ ফুচকাটি, সাধামাত্র গৃহীত'],
      'junk,diet,fast food,outside,order,pizza,burger,fuchka,বাইরের,ফুচকা,পিৎজা,বার্গার',
    ),
    e(
      ['A cup offered by a kind host', 'To refuse would have been rude, and it was raised well.', 'a sugar bowl with a clear conscience'],
      ['আপ্যায়নে এগিয়ে দেওয়া এক কাপ চা', 'না বলাটা অভদ্রতা হত। ছেলেবেলায় সে ভদ্রতা শিখেছিল।', 'নির্বিকার একটি চিনির কৌটা'],
      'sugar,tea,cha,coffee,sweet,mishti,চা,কফি,চিনি,মিষ্টি',
    ),
    e(
      ['The bottle was left at home', 'It was filled with such care each night, and admired each day.', 'one large bottle, still full'],
      ['বোতলটা বাসাতেই থেকে গেল', 'রোজ রাতে যত্ন করে ভরা হত, দিনে দূর থেকে দেখা হত।', 'পুরোপুরি ভরা একটি বড় বোতল'],
      'water,পানি,pani',
    ),
    e(
      ['Smoke from the pan, then a phone call for takeaway', 'It cooked with real feeling. The pan has not fully recovered.', 'one pan, soaking'],
      ['কড়াইয়ে ধোঁয়া, তারপর বাইরে থেকে অর্ডার', 'মন দিয়ে রেঁধেছিল। কড়াইটা এখনও পুরো সেরে ওঠেনি।', 'পানিতে ভিজিয়ে রাখা একটি কড়াই'],
      'cook,cooking,রান্না,ranna',
    ),
    e(
      ['A visit to a relative who insists', 'There was no surviving the second helping, nor declining the third.', 'a tiffin box sent home full'],
      ['নাছোড়বান্দা এক আত্মীয়ের বাড়ি যাওয়া', 'আরেকটু নাও, আরেকটু নাও। তিনবারের বার আর টিকল না।', 'সঙ্গে দিয়ে দেওয়া ভরা একটি টিফিন বাক্স'],
    ),
    e(
      ['Half a plate, to avoid wasting it', 'It could not bear waste. This noble quality was its undoing.', 'a spotless plate'],
      ['নষ্ট হবে বলে বাকিটুকু খেয়ে ফেলা', 'অপচয় সইতে পারত না। এই মহৎ গুণই তার কাল হল।', 'চেটেপুটে সাফ করা একটি প্লেট'],
    ),
    e(
      ['Rain, and someone mentioned khichuri', 'Against ordinary hunger it stood firm. This was not ordinary.', 'the smell of fried hilsa'],
      ['বৃষ্টি, আর কেউ একজন খিচুড়ির কথা তুলল', 'সাধারণ খিদের সামনে অটল ছিল। এটা সাধারণ ছিল না।', 'ইলিশ ভাজার ঘ্রাণ'],
    ),
  ],
  reading: [
    e(
      ['The same page read four times', 'It loved the first chapter. It knows the first paragraph by heart.', 'a bookmark that has not moved'],
      ['একই পাতা চারবার পড়া', 'প্রথম অধ্যায়টা ভালোবেসেছিল। প্রথম অনুচ্ছেদ এখন মুখস্থ।', 'জায়গা থেকে না নড়া একটি বুকমার্ক'],
      'read,reading,book,novel,pages,বই,উপন্যাস,boi',
    ),
    e(
      ['Buying more books than it opened', 'It had excellent taste and the best of intentions.', 'a tall and handsome unread pile'],
      ['যত বই পড়া, তার চেয়ে বেশি কেনা', 'রুচি ছিল চমৎকার, ইচ্ছাও ছিল আন্তরিক।', 'না পড়া বইয়ের উঁচু সুদর্শন একটি স্তূপ'],
      'book,novel,boi,বই,উপন্যাস,library',
    ),
    e(
      ['The pen ran out and was not replaced', 'The first entry was long and honest. The second says only: tired.', 'a lovely notebook, mostly blank'],
      ['কলমের কালি ফুরাল, নতুন কলম আর এল না', 'প্রথম পাতায় অনেক কথা। দ্বিতীয় পাতায় শুধু লেখা: ক্লান্ত।', 'প্রায় পুরোটা খালি একটি সুন্দর খাতা'],
      'journal,diary,write,writing,ডায়েরি,ডায়েরী,লিখ',
    ),
    e(
      ['Lay down to do it and closed its eyes', 'It went peacefully, open on the chest, under a good lamp.', 'reading glasses, slightly bent'],
      ['শুয়ে শুয়ে কাজটা করতে গিয়ে চোখ লেগে গেল', 'বুকের ওপর খোলা রেখে, বাতি জ্বালিয়ে, শান্তিতে চলে গেল।', 'সামান্য বাঁকা হয়ে যাওয়া একটি চশমা'],
    ),
    e(
      ['Stopped mid-sentence to look up one word', 'It picked up the phone for a meaning, and lost the meaning.', 'a sentence still waiting to end'],
      ['একটা শব্দের মানে খুঁজতে মাঝপথে থামা', 'মানে জানতে ফোন হাতে নিয়েছিল। তারপর আর কিছুর মানে রইল না।', 'শেষ হওয়ার অপেক্ষায় থাকা একটি বাক্য'],
    ),
    e(
      ['Reorganised the shelf by colour', 'It never got further, but the blues have never looked so well.', 'a shelf of great beauty'],
      ['তাকের বই রং মিলিয়ে সাজাতে গিয়ে', 'এর বেশি আর এগোয়নি। তবে নীল মলাটগুলো কখনও এত সুন্দর লাগেনি।', 'দেখার মতো একটি বইয়ের তাক'],
      'book,novel,boi,বই,উপন্যাস,library',
    ),
    e(
      ['A film version was discovered', 'It held out nobly until someone mentioned it was only two hours.', 'the trailer, watched twice'],
      ['বইটার সিনেমাও আছে, শুনে ফেলা', 'বীরের মতো টিকে ছিল, যতক্ষণ না কেউ বলল সিনেমাটা মাত্র দুই ঘণ্টার।', 'দুবার দেখা একটি ট্রেলার'],
      'book,novel,boi,বই,উপন্যাস',
    ),
    e(
      ['Someone asked, are you busy', 'It was not busy. It was only reading. That was the whole difficulty.', 'a long and pleasant conversation'],
      ['কেউ এসে জিজ্ঞেস করল, ব্যস্ত নাকি', 'ব্যস্ত তো ছিল না, শুধু পড়ছিল। বিপদটা সেখানেই।', 'লম্বা, চমৎকার এক আড্ডা'],
    ),
  ],
  learning: [
    e(
      ['Sore fingertips', 'It learned one chord and played it with its whole heart.', 'a guitar, now a handsome ornament'],
      ['আঙুলের ডগায় ব্যথা', 'একটাই কর্ড শিখেছিল, সেটাই প্রাণ ঢেলে বাজাত।', 'ঘরের শোভা বাড়ানো একটি গিটার'],
      'guitar,ukulele,গিটার',
    ),
    e(
      ['A broken streak', 'It could order an apple in the new language. No apple ever came.', 'an owl sending worried reminders'],
      ['টানা হাজিরায় একদিন ছেদ পড়ল', 'নতুন ভাষায় আপেল চাইতে শিখেছিল। আপেল কেউ দেয়নি।', 'উদ্বিগ্ন নোটিফিকেশন পাঠানো একটি অ্যাপ'],
      'language,spanish,french,japanese,german,korean,arabic,duolingo,ভাষা',
    ),
    e(
      ['An error on line one', 'It greeted the world, once, and the world was pleased to hear it.', 'forty open tabs'],
      ['প্রথম লাইনেই একটা এরর', 'একবার পৃথিবীকে হ্যালো বলেছিল। পৃথিবী শুনে খুশি হয়েছিল।', 'চল্লিশটি খোলা ট্যাব'],
      'code,coding,programming,python,কোডিং,প্রোগ্রামিং',
    ),
    e(
      ['It watched the videos and felt it had done enough', 'It became a great student of other people doing it.', 'a playlist saved for later'],
      ['ভিডিও দেখেই মনে হল অনেকটা হয়ে গেছে', 'অন্যরা কীভাবে করে, সে বিষয়ে পণ্ডিত হয়ে উঠেছিল।', 'পরে দেখার জন্য রাখা একটি প্লেলিস্ট'],
    ),
    e(
      ['Heard someone younger do it better', 'It was doing well until a child of nine played without looking.', 'the child, who has no regrets'],
      ['বয়সে ছোট একজনকে আরও ভালো পারতে দেখা', 'ভালোই চলছিল, যতক্ষণ না নয় বছরের এক শিশু না তাকিয়েই করে দেখাল।', 'শিশুটি, যার কোনো অনুতাপ নেই'],
    ),
    e(
      ['The course was bought, which seemed to settle it', 'Lifetime access. It did not require the whole lifetime.', 'lesson one, completed'],
      ['কোর্স কেনা হল, মনে হল কাজ শেষ', 'আজীবন প্রবেশাধিকার ছিল। গোটা জীবন আর লাগল না।', 'সম্পন্ন প্রথম ক্লাসটি'],
    ),
    e(
      ['Asked to perform for guests', 'It knew half of one thing. The whole drawing room wished to hear it.', 'an uncle still requesting an encore'],
      ['মেহমানের সামনে করে দেখানোর অনুরোধ', 'একটা জিনিস অর্ধেক পারত। গোটা বসার ঘর সেটাই দেখতে চাইল।', '"আরেকবার হোক" বলতে থাকা এক চাচা'],
    ),
    e(
      ['A new and more exciting interest', 'It was loved sincerely until something else came along.', 'its successor, also unwell'],
      ['আরও রোমাঞ্চকর নতুন এক শখের আগমন', 'তাকে মন থেকেই ভালোবাসা হয়েছিল, অন্য কিছু না আসা পর্যন্ত।', 'তার উত্তরসূরি, সেও অসুস্থ'],
    ),
  ],
  love: [
    e(
      ['A message sent at 1:14 in the morning', 'It was so firm by day. The night had other counsel.', 'two blue ticks and no reply'],
      ['রাত একটা চৌদ্দ মিনিটে পাঠানো একটি মেসেজ', 'দিনের বেলা খুব শক্ত ছিল। রাত অন্য পরামর্শ দিল।', 'দুটি নীল টিক, কোনো উত্তর নেই'],
      'ex,text,texting,message,msg,এক্স,মেসেজ,টেক্সট,এক্সকে',
    ),
    e(
      ['An old photograph came up uninvited', 'It had very nearly forgotten. The phone had not.', 'a folder it will delete someday'],
      ['না ডাকতেই পুরনো একটা ছবি সামনে এল', 'প্রায় ভুলেই গিয়েছিল। ফোনটা ভোলেনি।', 'একদিন মুছে ফেলা হবে এমন একটি ফোল্ডার'],
      'ex,move on,moving on,forget,breakup,এক্স,ভুলে,ব্রেকআপ',
    ),
    e(
      ['Rehearsed too many times before a mirror', 'It had the perfect words. It kept them safe.', 'an unsent speech, very moving'],
      ['আয়নার সামনে অতিরিক্ত মহড়া', 'ঠিক ঠিক কথাগুলো জানা ছিল। যত্ন করে নিজের কাছেই রেখে দিল।', 'না বলা একটি আবেগঘন ভাষণ'],
      'propose,proposal,crush,প্রপোজ,ক্রাশ',
    ),
    e(
      ['A biodata request from a relative', 'It wished to take things slowly. The aunties did not.', 'three well meaning aunties'],
      ['এক আত্মীয়ের বায়োডাটা চাওয়া', 'ধীরেসুস্থে এগোতে চেয়েছিল। খালারা তা চাননি।', 'তিনজন শুভাকাঙ্ক্ষী খালা'],
      'marry,marriage,married,wedding,biye,বিয়ে',
    ),
    e(
      ['A moment of tenderness', 'It was strong, and it was soft, and soft won. There are worse ways to go.', 'a heart still in working order'],
      ['মুহূর্তের দুর্বলতা', 'শক্ত ছিল, নরমও ছিল। নরমটাই জিতল। এর চেয়ে খারাপভাবেও যাওয়া যায়।', 'একটি হৃদয়, এখনও সচল'],
    ),
    e(
      ['Only looked at the profile to make sure', 'It made very sure, back as far as the year before last.', 'one accidental like, since withdrawn'],
      ['শুধু নিশ্চিত হতে প্রোফাইলটা একবার দেখা', 'খুব ভালো করেই নিশ্চিত হল, দুই বছর আগের ছবি পর্যন্ত।', 'ভুল করে দেওয়া একটি লাইক, পরে তুলে নেওয়া'],
      'ex,move on,moving on,forget,crush,stalk,এক্স,ক্রাশ,প্রোফাইল',
    ),
    e(
      ['Seen and not answered, then answered anyway', 'It meant to keep its dignity. It kept most of it.', 'a draft beginning with the word so'],
      ['দেখে উত্তর না দেওয়ার পর, উত্তর দিয়ে ফেলা', 'আত্মসম্মান ধরে রাখতে চেয়েছিল। বেশিরভাগটা রেখেছিল।', '“আচ্ছা শোনো” দিয়ে শুরু হওয়া একটি খসড়া'],
      'ex,text,texting,message,reply,crush,এক্স,মেসেজ,টেক্সট',
    ),
    e(
      ['Somebody remembered its birthday', 'It had held out so well. Then came two words and a small cake.', 'the cake box, kept for no reason'],
      ['কেউ একজন জন্মদিনটা মনে রেখেছিল', 'এতদিন শক্তই ছিল। তারপর এল দুটো শব্দ আর ছোট্ট একটা কেক।', 'অকারণে রেখে দেওয়া কেকের বাক্সটা'],
    ),
    e(
      ['A tender feeling, left out overnight', 'It was made with a whole heart. Hearts are busy places, and it was mislaid.', 'the whole heart, only a little creased'],
      ['নরম একটা অনুভূতি, সারারাত বাইরে পড়ে ছিল', 'পুরো মন দিয়ে করা হয়েছিল। মনে অনেক ভিড়, তার ভেতরে হারিয়ে গেল।', 'সেই মনটা, সামান্য ভাঁজ পড়া'],
    ),
  ],
  work: [
    e(
      ['It was put off until it could be done properly', 'It waited for the right mood. The mood sent no word.', 'the task, unchanged'],
      ['ভালোভাবে করা হবে বলে সরিয়ে রাখা', 'সঠিক মেজাজের অপেক্ষায় ছিল। মেজাজ কোনো খবর পাঠায়নি।', 'কাজটি, আগের মতোই'],
      'procrastinat*,later,postpone,delay,deadline,lazy,work,কাজ,আলসেমি,ডেডলাইন,olosh,alsemi,kaj',
    ),
    e(
      ['The chair received the clothes again', 'For one shining evening the floor was visible. We were there.', 'the chair, fully dressed'],
      ['চেয়ারে আবার কাপড় জমল', 'এক গৌরবময় সন্ধ্যায় মেঝে দেখা গিয়েছিল। আমরা সাক্ষী।', 'কাপড়ে ঢাকা সেই চেয়ারটি'],
      'room,clean,cleaning,tidy,laundry,declutter,organise,organize,ঘর,গোছ,গুছ,পরিষ্কার,gochano',
    ),
    e(
      ['An inbox that refilled overnight', 'It reached zero once, and sat very still to enjoy it.', 'many messages marked important'],
      ['রাতারাতি আবার ভরে যাওয়া ইনবক্স', 'একবার একদম খালি হয়েছিল। নড়াচড়া না করে সেটা উপভোগ করেছিল।', 'জরুরি বলে চিহ্নিত অনেক মেসেজ'],
      'email,inbox,mail,ইমেইল',
    ),
    e(
      ['Traffic, or so it was reported', 'It set out in good time in its imagination.', 'the words almost there'],
      ['জ্যাম, অন্তত তাই জানানো হয়েছিল', 'কল্পনায় সে সময়মতোই বেরিয়েছিল।', '“এই তো প্রায় এসে গেছি” কথাটি'],
      'on time,late,punctual,দেরি,সময়মতো,deri',
    ),
    e(
      ['Death by a thorough to-do list', 'It wrote everything down, ticked the writing down, and rested.', 'a list with one tick on it'],
      ['অতিশয় বিস্তারিত কাজের তালিকা', 'সব লিখে ফেলেছিল। লেখা হয়েছে বলে টিক দিয়ে বিশ্রামে গেল।', 'একটিমাত্র টিক দেওয়া একটি তালিকা'],
    ),
    e(
      ['Opened the file and admired its title', 'The title is excellent. It was centred with real devotion.', 'a document with a title'],
      ['ফাইল খুলে শিরোনামটার দিকে তাকিয়ে থাকা', 'শিরোনামটা চমৎকার। খুব যত্ন করে মাঝখানে বসানো হয়েছিল।', 'শিরোনাম লেখা একটি ডকুমেন্ট'],
    ),
    e(
      ['Spent all its energy choosing the right planner', 'A beautiful system. It awaited only something to hold.', 'a new planner, dated to January'],
      ['সঠিক প্ল্যানার বাছতেই শক্তি শেষ', 'ব্যবস্থাটা ছিল নিখুঁত। শুধু ভেতরে রাখার মতো কিছু বাকি ছিল।', 'জানুয়ারির তারিখ বসানো নতুন ডায়েরি'],
    ),
    e(
      ['A meeting about how to begin', 'It was discussed warmly by all, and adjourned.', 'minutes of the meeting'],
      ['কীভাবে শুরু করা যায়, সেই মিটিং', 'সবাই আন্তরিকভাবে আলোচনা করলেন। তারপর মুলতবি।', 'মিটিংয়ের কার্যবিবরণী'],
    ),
  ],
  general: [
    e(
      ['An ordinary week', 'No great misfortune took it. The kettle boiled, the days passed, and it slipped out.', 'the one who meant every word'],
      ['একটি সাধারণ সপ্তাহ', 'বড় কোনো বিপদ আসেনি। চা ফুটেছে, দিন গেছে, সে চুপচাপ বেরিয়ে গেছে।', 'সেই মানুষটি, যিনি মন থেকেই বলেছিলেন'],
    ),
    e(
      ['Forgotten once, and then more easily', 'It was made at midnight with fireworks outside. It was very much loved.', 'the memory of saying it aloud'],
      ['একবার ভোলা, তারপর ভোলা সহজ হয়ে গেল', 'মাঝরাতে, আতশবাজির আলোয় তার জন্ম। বড় আদরের ছিল।', 'জোরে উচ্চারণ করার স্মৃতিটুকু'],
    ),
    e(
      ['Told to too many people', 'It enjoyed the applause so much that it retired at once.', 'several friends who will ask about it'],
      ['বেশি লোককে জানিয়ে ফেলা', 'বাহবা এত ভালো লেগেছিল যে সঙ্গে সঙ্গে অবসরে চলে গেল।', 'কয়েকজন বন্ধু, যারা খোঁজ নেবেই'],
    ),
    e(
      ['Held over until the month had a rounder number', 'It meant to return on the first. There are many firsts. We keep watch.', 'a calendar, turned with hope'],
      ['মাসের পহেলা তারিখের অপেক্ষা', 'পহেলা থেকে ফিরবে কথা দিয়েছিল। পহেলা অনেক আসে। আমরা চেয়ে থাকি।', 'আশা নিয়ে পাতা ওল্টানো একটি ক্যালেন্ডার'],
    ),
    e(
      ['A busy spell, from which it did not return', 'It asked for very little. Some weeks even that was not to be found.', 'a kind thought, still alive'],
      ['একটানা ব্যস্ততা, যা থেকে আর ফেরেনি', 'চেয়েছিল খুব সামান্য। কোনো কোনো সপ্তাহে সেটুকুও মেলেনি।', 'একটি সদিচ্ছা, যা এখনও বেঁচে'],
    ),
    e(
      ['Missed once and judged too harshly', 'One lapse was all. It might have lived, had anyone forgiven it.', 'the right to try again'],
      ['একদিন বাদ পড়ায় বড় কঠিন বিচার', 'ভুল ছিল একটাই। কেউ মাফ করলে হয়তো বেঁচে যেত।', 'আবার চেষ্টা করার অধিকার'],
    ),
    e(
      ['Written on a slip of paper, then washed', 'It went through the laundry in a shirt pocket, and came out wiser.', 'a small soft ball of paper'],
      ['কাগজে লিখে পকেটে রেখে কাপড় ধোয়া', 'শার্টের পকেটে থেকে সাবানপানিতে ঘুরে এল। আর পড়া গেল না।', 'ছোট্ট নরম এক দলা কাগজ'],
    ),
    e(
      ['Peacefully, between one intention and the next', 'Brief was its life, and sincere. Few can say more.', 'you, who may make another'],
      ['এক সংকল্প আর আরেক সংকল্পের ফাঁকে', 'আয়ু ছিল অল্প, তবে খাঁটি। এর বেশি ক’জন বলতে পারে।', 'আপনি, যিনি আবার নতুন করে ভাবতে পারেন'],
    ),
    e(
      ['Someone asked how it was going', 'It could bear anything but a direct question.', 'the answer: going, going'],
      ['কেউ জিজ্ঞেস করে বসল, কতদূর হল', 'সব সইতে পারত, সরাসরি প্রশ্ন ছাড়া।', 'উত্তরটা: হচ্ছে, হচ্ছে'],
    ),
    e(
      ['Carried too long before being used', 'It was kept new for a fine occasion. Any day would have done.', 'a clean page'],
      ['ভালো দিনের আশায় তুলে রাখা', 'কোনো শুভ দিনের জন্য নতুন রাখা হয়েছিল। যেকোনো দিনই চলত।', 'একটি সাদা পাতা'],
    ),
  ],
};
