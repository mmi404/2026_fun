import type { Lang } from '../../../../shared/i18n';
import type { Category } from './match';

/** chargeTitle (40), remark (110), sentence (100 characters at most). */
export type Lines = readonly [string, string, string];

/**
 * Verdict ids are the category and the 1-based position: "gym-2". Links carry them, so only append;
 * never reorder or delete an entry.
 *
 * A verdict with a `hint` states a particular fact and is used only when the crime mentions it.
 * One without is general: it must read as true for any confession in its category.
 */
export const BANK: Record<Category, readonly (Record<Lang, Lines> & { hint?: string })[]> = {
  gym: [
    {
      hint: 'membership,admission,fee,paid,pay,paying,never went,taka,টাকা,মেম্বারশিপ,ভর্তি',
      en: ['Desertion of a Gym Membership', 'The treadmill has filed a missing person report. The monthly fee attends far more faithfully than you.', 'Visit the gym and explain yourself to the man at the front desk in complete sentences.'],
      bn: ['জিম মেম্বারশিপ পরিত্যাগ', 'ট্রেডমিল থানায় জিডি করেছে। আপনার টাকা মাসে মাসে হাজিরা দেয়, আপনার কোনো পাত্তা নেই।', 'জিমে গিয়ে রিসিপশনের ভাইকে দাঁড়িয়ে বুঝিয়ে বলবেন, এতদিন কোথায় ছিলেন।'],
    },
    {
      hint: 'shoe,sneaker,towel,bottle,outfit,juta,জুতা,তোয়ালে',
      en: ['Impersonating an Athlete', 'New shoes, a new bottle and a new towel are before the court. All three are in mint condition.', 'Wear the full outfit to the grocer and answer every question about your training honestly.'],
      bn: ['খেলোয়াড়ের ছদ্মবেশ ধারণ', 'নতুন জুতা, বোতল আর তোয়ালে আদালতে হাজির করা হয়েছে। তিনটাই এখনো দোকানের মতো ঝকঝকে।', 'পুরো জিমের সাজে কাঁচাবাজারে যাবেন, কেউ ট্রেনিং নিয়ে জিজ্ঞেস করলে সত্যি বলবেন।'],
    },
    {
      hint: 'walk,walking,হাঁটা,হাঁটতে,hata,hatte',
      en: ['Cancelling the Morning Walk', 'The 6 a.m. walk was announced to the whole household. The household found you under a quilt at 10.', 'Walk to the end of your road before breakfast while a relative reads out your announcement.'],
      bn: ['ভোরের হাঁটা বাতিল', 'ছয়টায় হাঁটবেন বলে পুরো বাসাকে জানিয়েছিলেন। বাসার লোক দশটায় আপনাকে কাঁথার নিচে পেয়েছে।', 'নাশতার আগে গলির মাথা পর্যন্ত হেঁটে আসবেন, পেছনে কেউ আপনার সেই ঘোষণা পড়ে শোনাবে।'],
    },
    {
      en: ['Unsettled Dealings with Exercise', 'The court has reviewed your history with physical effort and needs to sit down.', 'Do ten squats before the court, counting aloud in your most official voice.'],
      bn: ['ব্যায়ামঘটিত গোলযোগ', 'শরীরচর্চার সঙ্গে আপনার সম্পর্কের ফাইল পড়ে আদালত নিজেই একটু বসে জিরিয়ে নিচ্ছে।', 'আদালতের সামনে দশবার উঠবস করবেন, প্রতিবার গম্ভীর গলায় গুনবেন।'],
    },
    {
      en: ['Conduct Concerning Fitness', 'Your body was not consulted. It has sent a lawyer, who is stretching in the corridor.', 'Touch your toes, or negotiate politely with your knees until you get close.'],
      bn: ['ফিটনেস সংক্রান্ত আচরণ', 'আপনার শরীরের মতামত নেওয়া হয়নি। তার উকিল বারান্দায় হাত-পা টানটান করছে।', 'পায়ের আঙুল ছোঁবেন, না পারলে হাঁটুর সঙ্গে ভদ্রভাবে আলোচনায় বসবেন।'],
    },
    {
      en: ['Disturbing the Peace of a Muscle', 'Several muscles were summoned as witnesses. Most of them asked who was calling.', 'Climb one flight of stairs and deliver a short speech at the top.'],
      bn: ['মাংসপেশির শান্তিভঙ্গ', 'সাক্ষী হিসেবে কয়েকটা পেশিকে তলব করা হয়েছিল। বেশিরভাগ জানতে চেয়েছে, কে ডাকছে।', 'সিঁড়ি দিয়ে এক তলা উঠে ওপরে দাঁড়িয়ে ছোট একটা ভাষণ দেবেন।'],
    },
  ],
  study: [
    {
      hint: 'syllabus,chapter,সিলেবাস,অধ্যায়',
      en: ['Abandonment of a Syllabus', 'You have opened Chapter One eleven times. Chapter Two has never heard of you.', 'Read one full page while an elder stands guard over your phone.'],
      bn: ['সিলেবাস পরিত্যাগ', 'প্রথম অধ্যায় খুলেছেন এগারোবার। দ্বিতীয় অধ্যায় আপনাকে চেনেই না।', 'ফোনটা মায়ের আঁচলে বেঁধে রেখে টানা এক পাতা পড়বেন।'],
    },
    {
      hint: 'highlight,highlighter,হাইলাইট,দাগ',
      en: ['Reckless Highlighting', 'The whole book is now yellow. Asked to recall one line, the accused requested a short break.', 'Surrender one highlighter and recite three of the lines you attacked with it.'],
      bn: ['বেপরোয়া হাইলাইটিং', 'পুরো বই এখন হলুদ। একটা লাইন মুখস্থ শুনতে চাইতেই আপনি পানি খাওয়ার বিরতি চেয়েছেন।', 'একটা হাইলাইটার আদালতে জমা দেবেন, আর যা দাগিয়েছেন তার তিন লাইন মুখস্থ বলবেন।'],
    },
    {
      hint: 'night before,last night,last minute,cram,আগের রাত,রাত জেগে,rat jege,raat jege,ager rat',
      en: ['Night-Before Scholarship', 'A year of learning was attempted between 1 a.m. and the gate of the exam hall.', 'Finish your next revision a week early and sit alone with the strange calm that follows.'],
      bn: ['এক রাতের পাণ্ডিত্য', 'সারা বছরের পড়া ধরেছেন রাত একটায়, বাকিটা সেরেছেন পরীক্ষার হলের গেটে দাঁড়িয়ে।', 'পরের পরীক্ষার পড়া সাত দিন আগে শেষ করে সন্দেহজনক রকম শান্ত মনে একা বসে থাকবেন।'],
    },
    {
      hint: 'group study,গ্রুপ স্টাডি',
      en: ['Group Study Without the Study', 'Four hours were booked for revision. Witnesses recall cricket, a food order and your ghost story.', 'Teach your friends one chapter while they interrupt you exactly as you interrupted them.'],
      bn: ['গ্রুপ স্টাডির নামে আড্ডা', 'চার ঘণ্টার রিভিশন থেকে সাক্ষীদের মনে আছে শুধু ক্রিকেট, ঝালমুড়ি আর আপনার ভূতের গল্প।', 'বন্ধুদের একটা অধ্যায় বুঝিয়ে দেবেন, ওরা ঠিক আপনার মতো করে মাঝখানে কথা বলবে।'],
    },
    {
      hint: 'question,teacher asked,প্রশ্ন করল,প্রশ্নের',
      en: ['Hiding from a Teacher\'s Question', 'When the question came, you studied the floor with a devotion no textbook has ever received.', 'Raise your hand once this month and answer in a clear voice, however wrongly.'],
      bn: ['প্রশ্ন শুনে আত্মগোপন', 'স্যার প্রশ্ন করতেই আপনি যে মনোযোগে মেঝে দেখেছেন, কোনো বই তা কোনোদিন পায়নি।', 'এ মাসে একবার হাত তুলে পরিষ্কার গলায় উত্তর দেবেন, ভুল হলেও চলবে।'],
    },
    {
      hint: 'proxy,bunk,skipped class,skip class,skipping class,missed class,class faki,প্রক্সি,ক্লাস ফাঁকি,ক্লাস বাদ,ক্লাসে যাইনি',
      en: ['Truancy from a Classroom', 'Whatever the register may say, the bench swears you were not on it.', 'Sit through one whole class in the front row and answer the roll call yourself.'],
      bn: ['ক্লাস থেকে অন্তর্ধান', 'হাজিরা খাতায় যা-ই লেখা থাকুক, বেঞ্চ কসম কেটে বলছে আপনি ছিলেন না।', 'একটা পুরো ক্লাস সামনের বেঞ্চে বসে করবেন এবং রোল ডাকলে নিজের গলায় সাড়া দেবেন।'],
    },
    {
      en: ['Irregularities in Education', 'The court has examined your academic conduct and is cleaning its glasses again.', 'Explain one thing you learned this year to a child and take every follow-up question.'],
      bn: ['শিক্ষাঘটিত অনিয়ম', 'আপনার লেখাপড়ার নথি দেখে আদালত নিজের চশমাটা আবার মুছে নিচ্ছে।', 'এ বছর শেখা একটা জিনিস একটা বাচ্চাকে বোঝাবেন এবং তার সব “কেন”-র জবাব দেবেন।'],
    },
    {
      en: ['Offences Against Academia', 'Your books have filed a joint statement. It is long, and they expect you to skim it.', 'Sit at a desk for twenty minutes with one book and nothing that glows.'],
      bn: ['বিদ্যার বিরুদ্ধে অপরাধ', 'আপনার বইগুলো যৌথ বিবৃতি দিয়েছে। বিবৃতিটা লম্বা, তাদের ধারণা আপনি চোখ বুলিয়ে রেখে দেবেন।', 'একটা বই নিয়ে বিশ মিনিট টেবিলে বসবেন, আশেপাশে আলো জ্বলে এমন কোনো স্ক্রিন থাকবে না।'],
    },
    {
      en: ['Grave Matters of the Classroom', 'His Lordship also sat exams once, and insists on describing them before he rules.', 'Hear an elder\'s full story about their school days without interrupting once.'],
      bn: ['পড়াশোনা সংক্রান্ত গুরুতর বিষয়', 'জজ সাহেবও একদিন পরীক্ষা দিয়েছিলেন। রায়ের আগে সেই গল্প আপনাকে শুনতেই হবে।', 'কোনো মুরুব্বির “আমাদের সময়ে” গল্পটা মাঝখানে না থামিয়ে পুরোটা শুনবেন।'],
    },
  ],
  food: [
    {
      hint: 'fridge,sweets,mishti,chocolate,ফ্রিজ,মিষ্টি',
      en: ['Midnight Raid on the Refrigerator', 'The last sweet vanished at 1 a.m. You were found holding a spoon and denying all spoons.', 'Buy a fresh box and serve every other person before you touch one.'],
      bn: ['গভীর রাতে ফ্রিজে হানা', 'রাত একটায় শেষ মিষ্টিটা উধাও। আপনার হাতে চামচ, অথচ বলছেন চামচ জিনিসটা চেনেনই না।', 'এক বাক্স মিষ্টি কিনে এনে সবাইকে দিয়ে তারপর নিজে একটা নেবেন।'],
    },
    {
      hint: 'biryani,biriyani,birani,kacchi,বিরিয়ানি,কাচ্চি',
      en: ['Unreasonable Devotion to Biryani', 'You crossed the city in traffic for one plate of kacchi and called it a small errand.', 'Hand the potato from your next plate to the person beside you, smiling.'],
      bn: ['কাচ্চির প্রতি সীমাহীন আনুগত্য', 'এক প্লেট কাচ্চির জন্য দুই ঘণ্টা জ্যাম ঠেলেছেন, আর বাসায় বলেছেন, “একটু মোড়ে যাচ্ছি।”', 'পরের প্লেটের আলুটা হাসিমুখে পাশের জনের প্লেটে তুলে দেবেন।'],
    },
    {
      hint: 'order,foodpanda,delivery,অর্ডার',
      en: ['Ordering Out While Dinner Waited', 'A full meal sat at home. You paid a rider to bring its distant cousin in a box.', 'Eat home cooking for a week and praise one dish by name at every meal.'],
      bn: ['ঘরে ভাত রেখে অর্ডার', 'হাঁড়িতে রান্না তৈরি, অথচ ডেলিভারি ভাইকে দিয়ে বাক্সে করে তার দূর সম্পর্কের আত্মীয় আনিয়েছেন।', 'সাত দিন বাসার রান্না খাবেন এবং প্রতিবেলায় একটা পদের নাম ধরে প্রশংসা করবেন।'],
    },
    {
      hint: '=cha,=tea,=চা,চায়ের,চা খ',
      en: ['Breaking the Last-Cup Oath', 'You told the tea stall this was your final cup. The stall has been hearing that since March.', 'Visit the tong stall, order only a glass of water and endure the owner\'s face.'],
      bn: ['“এটাই শেষ কাপ” শপথ ভঙ্গ', 'টং দোকানের মামাকে বলেছিলেন এটাই শেষ চা। মামা কথাটা মার্চ মাস থেকে শুনছেন।', 'টং দোকানে গিয়ে শুধু এক গ্লাস পানি চাইবেন এবং মামার চাহনি সহ্য করবেন।'],
    },
    {
      hint: 'stole,steal,stolen,stealing,roommate*,মেস,রুমমেট,চুরি,churi,chips,চিপস,egg,ডিম',
      en: ['Theft from a Shared Shelf', 'Something belonging to somebody else is now part of you. The owner had counted.', 'Buy a better replacement and present it to the owner with both hands.'],
      bn: ['যৌথ তাক থেকে চুরি', 'অন্যের একটা জিনিস এখন আপনার পেটে। মালিক কিন্তু গুনে রেখেছিলেন।', 'একই জিনিস আরও ভালো দেখে কিনে দুই হাতে মালিকের কাছে তুলে দেবেন।'],
    },
    {
      en: ['A Grave Matter of Appetite', 'On hearing your statement, the court adjourned to find out what is for lunch.', 'Cook one dish yourself and serve it to a witness who is allowed to be honest.'],
      bn: ['রসনাঘটিত গুরুতর মামলা', 'আপনার জবানবন্দি শুনেই আদালত মুলতবি দিয়ে খোঁজ নিতে গেছে দুপুরে কী রান্না হয়েছে।', 'নিজ হাতে একটা পদ রেঁধে এমন কাউকে খাওয়াবেন, যার সত্যি বলার অনুমতি আছে।'],
    },
    {
      en: ['Irregular Conduct at the Table', 'Several plates were present at the scene. Not one is prepared to defend you.', 'Wash every dish after the next family meal without a single sigh.'],
      bn: ['খাওয়ার টেবিলে অনিয়ম', 'ঘটনাস্থলে কয়েকটা প্লেট ছিল। তাদের একটাও আপনার পক্ষে সাক্ষ্য দিতে রাজি নয়।', 'পরের বেলার সব বাসন ধোবেন, একটুও গজগজ না করে।'],
    },
    {
      en: ['Offences of the Stomach', 'Your stomach claims it acted entirely alone. The court has doubts.', 'Share the best thing you eat this week with someone who did not ask for it.'],
      bn: ['উদরসংক্রান্ত অপরাধ', 'আপনার পেট বলছে সব সে একাই করেছে। আদালত কথাটা বিশ্বাস করতে পারছে না।', 'এ সপ্তাহের সেরা খাবারটার ভাগ না চাইতেই একজনকে দেবেন।'],
    },
  ],
  sleep: [
    {
      hint: 'alarm,snooze,অ্যালার্ম',
      en: ['Serial Defiance of Alarm Clocks', 'Seven alarms were set five minutes apart. All seven have asked for witness protection.', 'Rise on the first ring tomorrow and stand in the middle of the room until you accept it.'],
      bn: ['অ্যালার্ম অবমাননা', 'পাঁচ মিনিট পরপর সাতটা অ্যালার্ম দিয়েছিলেন। সাতটাই এখন সাক্ষী সুরক্ষা চাইছে।', 'কাল প্রথম অ্যালার্মেই উঠে ঘরের মাঝখানে দাঁড়িয়ে থাকবেন, যতক্ষণ না ব্যাপারটা মেনে নেন।'],
    },
    {
      hint: 'on the way,rastay,রাস্তায়',
      en: ['False Report of Location', 'At 9:40 you said “I\'m on the road.” Investigators traced the road to your pillow.', 'Answer your next call from bed with the words “I am here with my pillow.”'],
      bn: ['ভুয়া অবস্থান জ্ঞাপন', '৯টা ৪০-এ ফোনে বলেছেন “আমি রাস্তায়”। তদন্তে দেখা গেছে, রাস্তাটা শেষ হয়েছে আপনার কোলবালিশে।', 'পরেরবার বিছানা থেকে কল ধরলে প্রথমেই বলবেন, “আমি কোলবালিশের সঙ্গে আছি।”'],
    },
    {
      hint: 'midnight,all night,late night,3am,4am,3 am,4 am,rat jaga,৩টা,৪টা,raat jaga,রাত জাগ,রাত জেগে,রাত তিনটা',
      en: ['Trespassing into the Small Hours', 'You announced bedtime at 11. At 3 you were still investigating the private life of octopuses.', 'Be in bed by 11 for five nights while your charger sleeps in another room.'],
      bn: ['গভীর রাতে অনধিকার জাগরণ', 'এগারোটায় “ঘুমাচ্ছি” ঘোষণা দিয়ে রাত তিনটায় অক্টোপাসের সংসার নিয়ে গবেষণা করছিলেন।', 'পাঁচ রাত এগারোটায় বিছানায় যাবেন, চার্জার ঘুমাবে পাশের ঘরে।'],
    },
    {
      hint: 'nap,napped,napping,afternoon,dupur,দুপুর,ভাতঘুম',
      en: ['Aggravated Afternoon Napping', 'A twenty-minute nap began after lunch. You woke in darkness and asked what year it was.', 'Set your next nap alarm on top of the wardrobe and climb up to silence it.'],
      bn: ['ভাতঘুমে সীমা লঙ্ঘন', 'ভাত খেয়ে বিশ মিনিটের জন্য শুয়েছিলেন। উঠেছেন অন্ধকারে, আর জিজ্ঞেস করেছেন এটা কোন সাল।', 'পরের ভাতঘুমের অ্যালার্ম রাখবেন আলমারির মাথায়, টুলে উঠে বন্ধ করবেন।'],
    },
    {
      hint: '=bed,bichana,বিছানা',
      en: ['Unlawful Occupation of a Bed', 'The mattress now holds your permanent outline and has started claiming tenant rights.', 'Make the bed tight every morning for a week so that climbing back in feels criminal.'],
      bn: ['বিছানা অবৈধ দখল', 'তোশকে আপনার স্থায়ী ছাপ পড়ে গেছে। সে এখন ভাড়াটিয়ার অধিকার দাবি করছে।', 'সাত দিন সকালে উঠেই বিছানা টানটান করবেন, যাতে আবার শুতে গেলে নিজেকে অপরাধী লাগে।'],
    },
    {
      en: ['A Matter Involving Sleep', 'The court has examined your relationship with your pillow and calls it complicated.', 'Inform your pillow, out loud, that the two of you need some boundaries.'],
      bn: ['নিদ্রাসংক্রান্ত মামলা', 'বালিশের সঙ্গে আপনার সম্পর্ক খতিয়ে দেখে আদালত বলছে, ব্যাপারটা জটিল।', 'বালিশকে শুনিয়ে বলবেন, আপনাদের দুজনের মধ্যে এবার কিছু সীমারেখা দরকার।'],
    },
    {
      en: ['Disorder in the Hours of Rest', 'Your body clock was summoned. It arrived at the wrong time and would not say why.', 'For one full day, ask the eldest person present before you are allowed to yawn.'],
      bn: ['বিশ্রামের সময়ে বিশৃঙ্খলা', 'আপনার দেহঘড়িকে তলব করা হয়েছিল। সে ভুল সময়ে হাজির হয়ে কারণ বলতে রাজি হয়নি।', 'সারা দিনে হাই তুলতে হলে আগে বাসার বড় কারও অনুমতি নেবেন।'],
    },
    {
      en: ['Dealings with a Mattress', 'The subject is so restful that His Lordship has removed his wig to consider it.', 'Fold your quilt into a perfect square and invite someone to inspect it.'],
      bn: ['তোশক সংক্রান্ত লেনদেন', 'বিষয়টা এতই আরামদায়ক যে জজ সাহেব পরচুলা খুলে বিবেচনা করছেন।', 'কাঁথাটা নিখুঁত চার ভাঁজ করে কাউকে ডেকে পরিদর্শন করাবেন।'],
    },
  ],
  phone: [
    {
      hint: 'scroll,স্ক্রল',
      en: ['Scrolling Without a Licence', 'Your thumb travelled further this year than you did. It has applied for its own passport.', 'Leave your phone in the kitchen for one evening and look out of a real window.'],
      bn: ['লাইসেন্সবিহীন স্ক্রলিং', 'এ বছর আপনার বুড়ো আঙুল আপনার চেয়ে বেশি পথ পাড়ি দিয়েছে। সে আলাদা পাসপোর্ট চেয়েছে।', 'এক সন্ধ্যা ফোন চালের ড্রামের ওপর রেখে জানালায় বসে কাক গুনবেন।'],
    },
    {
      hint: 'reel,tiktok,video,=রিল,রিলস',
      en: ['Perjury Concerning One Last Reel', 'You swore to watch one video. At 140 the court stopped counting out of pity.', 'Narrate your last five videos from memory to a patient elder.'],
      bn: ['“আর একটা রিল” বলে মিথ্যা শপথ', 'শপথ করেছিলেন একটাই দেখবেন। ১৪০ নম্বরে গিয়ে আদালত মায়া করে গোনা বন্ধ করে দেয়।', 'শেষ দেখা পাঁচটা রিলের কাহিনি এক মুরুব্বিকে মুখস্থ শোনাবেন।'],
    },
    {
      hint: 'battery,charge,charger,ব্যাটারি,চার্জ',
      en: ['Endangering a Battery', 'At 3% you were seen crouching beside a wall socket, refusing to get up for dinner.', 'Charge the phone in another room and visit it only at mealtimes, like a distant uncle.'],
      bn: ['ব্যাটারির জীবন বিপন্ন করা', 'তিন পার্সেন্ট চার্জে প্লাগের পাশে উবু হয়ে বসে ছিলেন, ভাত খেতেও ওঠেননি।', 'ফোন চার্জে থাকবে অন্য ঘরে, দেখা করতে যাবেন শুধু খাওয়ার সময়, দূরের মামার মতো।'],
    },
    {
      hint: 'seen,on read,reply,রিপ্লাই,সিন করে',
      en: ['Desertion After “Seen”', 'You read it, smiled and composed a fine reply in your heart. Nine days have passed.', 'Answer your three oldest chats today without once typing “just saw this”.'],
      bn: ['মেসেজ সিন করে গায়েব', 'পড়েছেন, হেসেছেন, মনে মনে চমৎকার উত্তরও লিখেছেন। এরপর কেটে গেছে নয় দিন।', 'পুরোনো তিনটা মেসেজের উত্তর দেবেন, “এইমাত্র দেখলাম” লেখা সম্পূর্ণ নিষেধ।'],
    },
    {
      hint: 'screen time,স্ক্রিন টাইম',
      en: ['Suppression of a Screen Time Report', 'The weekly report arrived. You dismissed it in half a second and blamed the maps app.', 'Stand at dinner and declare your screen time in hours and minutes, with dignity.'],
      bn: ['স্ক্রিন টাইম রিপোর্ট গোপন', 'সাপ্তাহিক রিপোর্ট আসামাত্র সরিয়ে দিয়েছেন, পরে দোষ চাপিয়েছেন গুগল ম্যাপের ঘাড়ে।', 'খাবার টেবিলে দাঁড়িয়ে নিজের স্ক্রিন টাইম ঘণ্টা-মিনিটসহ ঘোষণা করবেন।'],
    },
    {
      en: ['Matters Arising from a Screen', 'The court asked your phone for its side. It lit up and demanded a software update.', 'Keep it face down for one whole meal and talk to whoever sits across from you.'],
      bn: ['স্ক্রিনঘটিত মামলা', 'আদালত আপনার ফোনের বক্তব্য চেয়েছিল। সে জ্বলে উঠে আগে আপডেট চেয়েছে।', 'এক বেলার খাওয়া শেষ না হওয়া পর্যন্ত ফোন উপুড় থাকবে, গল্প করবেন সামনের মানুষের সঙ্গে।'],
    },
    {
      en: ['Improper Relations with a Device', 'You and your handset have been seen together. Neither party is denying it.', 'Sit your phone beside a potted plant and leave them alone for an hour.'],
      bn: ['যন্ত্রের সঙ্গে অতি ঘনিষ্ঠতা', 'আপনাকে আর আপনার হ্যান্ডসেটকে একসঙ্গে দেখা গেছে। দুই পক্ষের কেউ অস্বীকার করছে না।', 'ফোনটাকে টবের গাছের পাশে রেখে এক ঘণ্টা দুজনকে একা থাকতে দেবেন।'],
    },
    {
      en: ['Digital Misconduct', 'His Lordship cannot operate the evidence and has sent for a nephew.', 'Teach an elder one thing on their phone, patiently, twice if required.'],
      bn: ['ডিজিটাল অসদাচরণ', 'প্রমাণ হিসেবে জমা পড়া যন্ত্রটা জজ সাহেব চালাতে পারছেন না। ভাগ্নেকে ডাকা হয়েছে।', 'একজন মুরুব্বিকে তাঁর ফোনের একটা জিনিস ধৈর্য ধরে শেখাবেন, দরকারে দুইবার।'],
    },
  ],
  love: [
    {
      hint: 'hmm,হুম',
      en: ['Over-Analysis of a Single “Hmm”', 'You and two friends studied a one-word reply for the length of a football match.', 'Ask the sender, in plain words, what they meant, and survive the answer.'],
      bn: ['একটা “হুম” নিয়ে অতিগবেষণা', 'এক শব্দের উত্তর নিয়ে আপনি আর দুই বন্ধু মিলে একটা ফুটবল ম্যাচের সমান সময় গবেষণা করেছেন।', 'যিনি “হুম” লিখেছেন তাঁকেই সোজা জিজ্ঞেস করবেন মানে কী, উত্তর যা-ই আসুক সামলাবেন।'],
    },
    {
      hint: 'typing,typed,deleted,delete,টাইপ,মুছে',
      en: ['Typing and Deleting in Broad Daylight', 'The other party watched “typing…” for six minutes and received the word “ok”.', 'Write your next message once and send it before the ninth proofreading.'],
      bn: ['প্রকাশ্যে লিখে মুছে ফেলা', 'ওপাশের মানুষ ছয় মিনিট “টাইপিং…” দেখলেন, শেষে হাতে পেলেন “আচ্ছা”।', 'পরের মেসেজটা একবার লিখবেন এবং নয়বার না পড়েই পাঠিয়ে দেবেন।'],
    },
    {
      hint: 'profile,stalk,প্রোফাইল',
      en: ['Searching a Profile Without Warrant', 'Forty visits to one profile are on record, plus one accidental heart on a photo from 2018.', 'Leave that heart exactly where it is and stand by it with your head held high.'],
      bn: ['বিনা পরোয়ানায় প্রোফাইল তল্লাশি', 'এক প্রোফাইলে চল্লিশবার হানা, তার ওপর ২০১৮ সালের ছবিতে অসাবধানে একটা লাভ রিঅ্যাক্ট।', 'রিঅ্যাক্টটা তুলবেন না। বুক ফুলিয়ে ওটার দায় স্বীকার করবেন।'],
    },
    {
      hint: 'crush,ক্রাশ',
      en: ['Concealing a Crush from No One', 'You believed it was a secret. Your roommate, your aunt and the tea seller have all testified.', 'Say that name once at home without smiling, and repeat until you manage it.'],
      bn: ['সবার জানা গোপন প্রেম', 'আপনার ধারণা কেউ জানে না। অথচ রুমমেট, ফুফু আর চায়ের মামা জবানবন্দি দিয়ে গেছেন।', 'বাসায় সবার সামনে নামটা একবার না হেসে বলবেন, না পারলে আবার।'],
    },
    {
      en: ['Disorderly Affairs of the Heart', 'Your heart has testified. The court found it keen, loud and wholly unreliable.', 'Tell one trusted friend the whole story, including the part you keep editing out.'],
      bn: ['হৃদয়ঘটিত বিশৃঙ্খলা', 'আপনার হৃদয় সাক্ষ্য দিয়েছে। সাক্ষী উৎসাহী, সরব এবং মোটেই নির্ভরযোগ্য নয়।', 'এক বিশ্বস্ত বন্ধুকে পুরো ঘটনা বলবেন, যে অংশটা প্রতিবার বাদ দেন সেটাসহ।'],
    },
    {
      en: ['A Matter of Romance', 'His Lordship claims no experience of such things and has blushed through his powder.', 'Write one honest sentence by hand and read it before deciding anything.'],
      bn: ['প্রণয় সংক্রান্ত মামলা', 'জজ সাহেব বলছেন এসব ব্যাপারে তাঁর অভিজ্ঞতা নেই, অথচ তাঁর কান লাল হয়ে গেছে।', 'নিজের হাতে একটা সৎ বাক্য লিখে পড়বেন, তারপর যা করার করবেন।'],
    },
    {
      en: ['Acting Under the Influence of Feelings', 'You appear to have had a feeling, after which you did something, or nothing.', 'Take a walk without rehearsing any conversation, past or future.'],
      bn: ['আবেগের বশে আচরণ', 'আপনার মনে কিছু একটা হয়েছিল। তারপর আপনি কিছু করেছেন, অথবা কিছুই করেননি।', 'পুরোনো বা ভবিষ্যতের কোনো কথোপকথন রিহার্সাল না করে একটু হেঁটে আসবেন।'],
    },
  ],
  money: [
    {
      hint: 'order,parcel,daraz,অর্ডার,পার্সেল,দারাজ',
      en: ['Reckless Ordering of Parcels', 'Exhibit: a parcel you have no memory of ordering, holding an object you cannot name.', 'Use the object daily until you can explain to this court what it is for.'],
      bn: ['বেপরোয়া অর্ডার প্রদান', 'আদালতে হাজির এমন এক পার্সেল, যা কবে অর্ডার করেছেন মনে নেই, ভেতরের জিনিসটার নামও অজানা।', 'ওই জিনিস রোজ ব্যবহার করবেন, যতদিন না আদালতকে বোঝাতে পারেন ওটা কী কাজে লাগে।'],
    },
    {
      hint: 'salary,beton,বেতন',
      en: ['Disappearance of a Salary', 'The money arrived on the 1st. By the 5th your wallet held one old bus ticket.', 'Write down every expense for a week and read the list aloud each night in a trembling voice.'],
      bn: ['বেতন নিখোঁজ', 'টাকা এসেছিল এক তারিখে। পাঁচ তারিখে মানিব্যাগ তল্লাশি করে মিলেছে একটা পুরোনো বাস টিকিট।', 'সাত দিন প্রতিটা খরচ খাতায় লিখে রোজ রাতে কাঁপা গলায় পড়ে শোনাবেন।'],
    },
    {
      hint: 'discount,sale,offer,ডিসকাউন্ট,ছাড়ে,অফার',
      en: ['Self-Deception by Discount', 'You spent 1,200 to save 150 and have been calling yourself clever ever since.', 'Before your next sale purchase, write the reason on your palm and show a friend.'],
      bn: ['ছাড়ের নামে আত্মপ্রতারণা', 'দেড়শ টাকা বাঁচাতে বারোশ খরচ করে বলে বেড়াচ্ছেন, “কী দাঁওটাই না মেরেছি!”', 'পরের অফারে কিছু কেনার আগে কারণটা হাতের তালুতে লিখে এক বন্ধুকে দেখাবেন।'],
    },
    {
      hint: 'savings,piggy bank,মাটির ব্যাংক,সঞ্চয়,জমানো',
      en: ['Demolition of a Savings Box', 'It was to be broken only in an emergency. The emergency was a phone cover.', 'Drop one note into a new savings box daily, with your back turned to all phone covers.'],
      bn: ['মাটির ব্যাংক ভাঙচুর', 'বলেছিলেন বিপদে না পড়লে ভাঙবেন না। বিপদটা ছিল একটা ফোনের কভার।', 'নতুন ব্যাংকে এক মাস রোজ একটা নোট ফেলবেন, ফোনের কভারের দিকে তাকানো বারণ।'],
    },
    {
      hint: 'loan,borrow,borrowed,debt,dhar,=ধার,ধার কর,ধার নি,ঋণ',
      en: ['Selective Memory Concerning Loans', 'You recall every coin a friend owes you. Your own debts you dismiss as folklore.', 'Repay the smallest one today and announce the fact no more than once.'],
      bn: ['ধারের বেলায় স্মৃতিভ্রংশ', 'বন্ধুর কাছে আপনার পাওনা পাই পাই মনে থাকে, আর নিজের দেনাকে বলেন লোককথা।', 'সবচেয়ে ছোট ধারটা আজই শোধ করবেন এবং কথাটা একবারের বেশি প্রচার করবেন না।'],
    },
    {
      hint: 'lie,lied,lying,mittha,mithya,মিথ্যা',
      en: ['Raising Funds by Storytelling', 'The money was perfectly real. The reason given for it has never been sighted.', 'Confess the true use to whoever paid, after serving them a cup of tea.'],
      bn: ['গল্প বলে টাকা আদায়', 'টাকাটা আসল ছিল। যে কারণ দেখিয়ে নিয়েছেন, সেটা আজ পর্যন্ত কেউ চোখে দেখেনি।', 'যাঁর টাকা, তাঁর হাতে এক কাপ চা ধরিয়ে আসল খরচটা স্বীকার করবেন।'],
    },
    {
      en: ['Questionable Conduct with Money', 'The court set out to follow the money and lost it at the second corner.', 'Count your cash aloud, slowly, while a family member looks on hopefully.'],
      bn: ['টাকাপয়সার সন্দেহজনক লেনদেন', 'আদালত টাকার পিছু নিয়েছিল। দ্বিতীয় মোড়ে গিয়ে আর খুঁজে পায়নি।', 'পরিবারের একজন আশাভরা চোখে তাকিয়ে থাকবে, আপনি তার সামনে টাকা গুনবেন।'],
    },
    {
      en: ['A Matter of Finance', 'Called to testify, your wallet opened only with the greatest reluctance.', 'Buy somebody a cup of tea and never mention it again.'],
      bn: ['টাকাকড়ি সংক্রান্ত মামলা', 'সাক্ষ্য দিতে ডাকা হলে আপনার মানিব্যাগ মুখ খুলেছে খুবই অনিচ্ছায়।', 'একজনকে এক কাপ চা খাওয়াবেন এবং কথাটা আর কখনো তুলবেন না।'],
    },
    {
      en: ['Irregularities in the Accounts', 'His Lordship has tried the arithmetic twice and now wishes to lie down.', 'Hunt down one lost coin at home and enter it formally in a ledger.'],
      bn: ['হিসাবে গরমিল', 'জজ সাহেব দুইবার হিসাব মেলাতে গিয়ে এখন একটু শুয়ে থাকতে চাইছেন।', 'বাসায় হারিয়ে থাকা একটা কয়েন খুঁজে বের করে খাতায় রীতিমতো জমা দেখাবেন।'],
    },
  ],
  friends: [
    {
      hint: 'five minute,5 minute,5 min,on the way,rastay,পাঁচ মিনিট,রাস্তায়',
      en: ['Fraud by “Five Minutes Away”', 'You remained five minutes away for fifty minutes, much of it wrapped in a towel.', 'Reach the next meetup first and guard the bench until the others arrive.'],
      bn: ['“পাঁচ মিনিটে আসছি” প্রতারণা', 'পঞ্চাশ মিনিট ধরে আপনি পাঁচ মিনিট দূরে ছিলেন। তার বেশিরভাগ সময় গামছা কাঁধে।', 'পরের আড্ডায় সবার আগে পৌঁছে টং দোকানের বেঞ্চ পাহারা দেবেন।'],
    },
    {
      hint: 'cancel,cancelled,cancelling,বাতিল',
      en: ['Cancelling With Visible Joy', 'You sent “so sorry, can\'t make it” and then danced in your oldest T-shirt.', 'Propose the next plan yourself, choose the place and appear there in person.'],
      bn: ['সানন্দে প্ল্যান বাতিল', '“সরি দোস্ত, আসতে পারছি না” পাঠিয়েই পুরোনো টি-শার্ট পরে খুশিতে গড়াগড়ি দিয়েছেন।', 'পরের প্ল্যান আপনি করবেন, জায়গা আপনি ঠিক করবেন এবং সশরীরে হাজির হবেন।'],
    },
    {
      hint: 'trip,=tour,cox,ট্যুর,কক্সবাজার',
      en: ['Conspiracy to Tour One Day', 'The tour has a group chat, a budget and three group names. It has never had a date.', 'Post a real date in the group and telephone each member until they commit.'],
      bn: ['“একদিন ট্যুরে যাব” ষড়যন্ত্র', 'ট্যুরের গ্রুপ আছে, বাজেট আছে, গ্রুপের নাম বদলেছে তিনবার। শুধু তারিখটাই নেই।', 'গ্রুপে একটা তারিখ দিয়ে সবাই “হ্যাঁ” না বলা পর্যন্ত একে একে ফোন করবেন।'],
    },
    {
      hint: 'traffic,=jam,জ্যাম',
      en: ['Using Traffic as a False Witness', 'Your tale of gridlock held well until a ceiling fan appeared behind you on video.', 'Next time, confess “I haven\'t left yet” before anyone has to ask.'],
      bn: ['জ্যামের ঘাড়ে মিথ্যা দোষ', 'ভিডিও কলে জ্যামের বর্ণনা দিচ্ছিলেন, পেছনে ঘুরছিল আপনার ঘরের ফ্যান।', 'পরেরবার কেউ জিজ্ঞেস করার আগেই বলবেন, “এখনো বের হইনি।”'],
    },
    {
      hint: 'birthday,জন্মদিন',
      en: ['Forgetting a Birthday', 'Three days late, you sent “belated” and a picture of somebody else\'s cake.', 'Remember the next one unaided and arrive carrying something that can be eaten.'],
      bn: ['জন্মদিন বিস্মরণ', 'তিন দিন পর “বিলেটেড” লিখে ইন্টারনেট থেকে নামানো কেকের ছবি পাঠিয়েছেন।', 'পরের জন্মদিন নিজে থেকে মনে রাখবেন এবং খাওয়ার মতো কিছু হাতে নিয়ে হাজির হবেন।'],
    },
    {
      hint: 'catch up,meet up,meetup,দেখা করি,দেখা হয় না,dekha kor*',
      en: ['Meeting “One Day”', '“We must catch up” has been exchanged fourteen times. Neither side has named a day.', 'Turn up at their door with singaras and talk until one of you yawns.'],
      bn: ['“একদিন বসব” জালিয়াতি', '“অনেকদিন দেখা নাই, বসা দরকার” বলেছেন চৌদ্দবার। কবে বসবেন, একবারও বলেননি।', 'এক ঠোঙা সিঙাড়া নিয়ে তার বাসায় গিয়ে হাই ওঠা পর্যন্ত গল্প করবেন।'],
    },
    {
      hint: 'ghost*,ignored,ignoring,no reply,never replied,গায়েব,উধাও,রিপ্লাই,gayeb,udhao',
      en: ['Vanishing Without Notice', 'Messages were sent into the void. The void reports that nothing came back.', 'Message first, keep your excuse to one line and accept all the teasing.'],
      bn: ['বিনা নোটিশে উধাও', 'বন্ধু মেসেজ পাঠিয়েই গেছে, আপনি অদৃশ্য। নিখোঁজ ডায়েরি করার কথা ভাবা হচ্ছিল।', 'নিজে থেকে আগে মেসেজ দেবেন, অজুহাত এক লাইনের বেশি নয়, খোঁটাটা হজম করবেন।'],
    },
    {
      en: ['Offences Against Friendship', 'Your friends were called as character witnesses. They are still arguing over who goes first.', 'Ring a friend for no reason at all and survive the question “What happened?”'],
      bn: ['বন্ধুত্বের বিরুদ্ধে অপরাধ', 'চরিত্রের সাক্ষ্য দিতে বন্ধুদের ডাকা হয়েছিল। কে আগে বলবে, সেই ঝগড়া এখনো চলছে।', 'কোনো কাজ ছাড়া এক বন্ধুকে ফোন করবেন এবং “কী হইছে?” প্রশ্নটা সামলাবেন।'],
    },
    {
      en: ['Matters of the Social Circle', 'The court finds your friendships alive, noisy and owed a little attention.', 'Pay for the next round of tea and let somebody else choose the topic.'],
      bn: ['আড্ডামহলের বিষয়াদি', 'আদালতের পর্যবেক্ষণ: আপনার বন্ধুত্ব বেঁচে আছে, হইচইও আছে, শুধু একটু যত্ন পাওনা।', 'পরের দফা চায়ের বিল দেবেন এবং আলোচনার বিষয় অন্য কাউকে ঠিক করতে দেবেন।'],
    },
    {
      en: ['Conduct Among Companions', 'Everyone named in this file insists that the fault was somebody else\'s.', 'Send your group one sincere compliment and endure their suspicion.'],
      bn: ['সঙ্গীসাথিঘটিত মামলা', 'এই নথিতে যাদের নাম আছে, তাদের প্রত্যেকে বলছে দোষটা অন্য কারও।', 'গ্রুপে একটা আন্তরিক প্রশংসা পাঠিয়ে সবার সন্দেহ সহ্য করবেন।'],
    },
  ],
  work: [
    {
      hint: 'procrastinat*,গড়িমসি,আলসেমি,alsemi',
      en: ['First-Degree Procrastination', 'The task needed twenty minutes. Preparing to prepare for it has taken three days.', 'Finish one task before you are permitted to make a list about it.'],
      bn: ['প্রথম মাত্রার গড়িমসি', 'কাজটা ছিল বিশ মিনিটের। শুরু করার প্রস্তুতির প্রস্তুতিতেই গেছে তিন দিন।', 'টু-ডু লিস্ট বানানোর আগেই একটা কাজ শেষ করে ফেলবেন।'],
    },
    {
      hint: 'deadline,ডেডলাইন',
      en: ['Endangering a Deadline', 'The file was named final, then final2, then final-really, and left at 11:59.', 'Submit one thing a full day early and sit quietly while nobody notices.'],
      bn: ['ডেডলাইন বিপন্ন করা', 'ফাইলের নাম ছিল final, তারপর final2, তারপর final-sotti, আর রওনা দিয়েছে ১১টা ৫৯-এ।', 'একটা কাজ পুরো একদিন আগে জমা দিয়ে চুপচাপ বসে থাকবেন, কেউ টের না পেলেও।'],
    },
    {
      hint: 'pretend,pretended,cricket,match,ভান,খেলা দেখ',
      en: ['Impersonating a Busy Person', 'Your laptop displayed a spreadsheet. Your glasses reflected a cricket match.', 'Work for one hour with your screen turned to face the whole room.'],
      bn: ['ব্যস্ততার অভিনয়', 'ল্যাপটপে খোলা ছিল এক্সেল শিট, চশমার কাচে দেখা গেছে খেলার স্কোর।', 'স্ক্রিন পুরো ঘরের দিকে ঘুরিয়ে টানা এক ঘণ্টা কাজ করবেন।'],
    },
    {
      hint: 'almost done,nearly done,boss,=বস,=বসকে,প্রায় শেষ',
      en: ['Perjury by “Almost Done”', 'You told the boss it was nearly finished. The file held a title in a very handsome font.', 'Type the opening paragraph of your next task before looking at a single font.'],
      bn: ['“প্রায় শেষ” মিথ্যা জবানবন্দি', 'বসকে বলেছেন কাজ প্রায় শেষ। ফাইল খুলে পাওয়া গেছে সুন্দর ফন্টে লেখা একটা শিরোনাম।', 'পরের কাজে ফন্টের দিকে তাকানোর আগেই প্রথম অনুচ্ছেদ লিখে ফেলবেন।'],
    },
    {
      hint: 'later,postpone,postponed,postponing,pore korbo,পরে করব,কালকে করব,kalke korbo',
      en: ['Postponement to a Mythical Hour', 'Every duty was moved to “after lunch”, a period this court finds to have lasted until April.', 'Clear your oldest pending job before lunch, even if the rice turns cold.'],
      bn: ['“খেয়ে উঠে করব” জালিয়াতি', 'সব কাজ ঠেলেছেন “খেয়ে উঠে করব” বলে। আদালতের হিসাবে সেই খাওয়া চলেছে এপ্রিল পর্যন্ত।', 'সবচেয়ে পুরোনো ঝুলে থাকা কাজটা শেষ না করে দুপুরের ভাতে হাত দেবেন না।'],
    },
    {
      en: ['Irregular Conduct Regarding Duty', 'The court would rule at once but has decided, in your honour, to finish its tea first.', 'Finish the smallest task you have before you sit down again.'],
      bn: ['দায়িত্ব পালনে অনিয়ম', 'আদালত এখনই রায় দিত, তবে আপনার সম্মানে আগে চা-টা শেষ করছে।', 'হাতের সবচেয়ে ছোট কাজটা শেষ না করে আর বসবেন না।'],
    },
    {
      en: ['Offences Against Productivity', 'Your work was summoned as a witness. It could not be located at the time of hearing.', 'Clear your desk completely, then produce one useful thing on it.'],
      bn: ['কর্মঘটিত অপরাধ', 'আপনার কাজকে সাক্ষী হিসেবে ডাকা হয়েছিল। শুনানির সময় তাকে পাওয়া যায়নি।', 'টেবিল পুরো খালি করে সেখানে বসে অন্তত একটা দরকারি কাজ নামাবেন।'],
    },
    {
      en: ['A Complaint from the Bureau of Effort', 'His Lordship works one day a week, and even he has raised an eyebrow.', 'Tell one person what you will do tomorrow and grant them the right to check.'],
      bn: ['পরিশ্রম দপ্তরের অভিযোগ', 'জজ সাহেব নিজে সপ্তাহে একদিন কাজ করেন, তবু আপনার বিবরণ শুনে তাঁর ভ্রু কুঁচকে গেছে।', 'কাল কী করবেন তা একজনকে জানিয়ে রাখবেন এবং তাকে খোঁজ নেওয়ার অধিকার দেবেন।'],
    },
  ],
  resolutions: [
    {
      hint: 'new year,resolution,নতুন বছর,রেজোলিউশন',
      en: ['Recall of a New and Improved Self', 'A better you was launched on 1 January with a speech. It was withdrawn on the 4th.', 'Keep one small promise for three days and tell absolutely nobody.'],
      bn: ['“নতুন আমি” বাজার থেকে প্রত্যাহার', '১ জানুয়ারি ঘটা করে নতুন মানুষ চালু করেছিলেন, ৪ তারিখেই সেটা তুলে নিয়েছেন।', 'একটা ছোট প্রতিজ্ঞা তিন দিন রাখবেন এবং কাউকে কিচ্ছু জানাবেন না।'],
    },
    {
      hint: 'project,প্রজেক্ট',
      en: ['Orphaning a Side Project', 'The project has a name, a logo and a folder. Witnesses confirm it has nothing else.', 'Complete its smallest piece before you are allowed to rename that folder.'],
      bn: ['প্রজেক্ট এতিম করা', 'প্রজেক্টের নাম আছে, লোগো আছে, ফোল্ডারও আছে। সাক্ষীরা বলছেন, আর কিছু নেই।', 'সবচেয়ে ছোট অংশটা শেষ না করা পর্যন্ত ফোল্ডারের নাম বদলাতে পারবেন না।'],
    },
    {
      hint: 'monday,রবিবার,সোমবার,robibar,shombar',
      en: ['Repeat Offence of “From Monday”', 'The year offered fifty-two Mondays. You found something wrong with every one of them.', '30 days without saying “I\'ll start Monday.”'],
      bn: ['“রবিবার থেকে” পুনরাবৃত্ত অপরাধ', 'এ বছর বাহান্নটা রবিবার এসেছিল। আপনি প্রতিটায় কোনো না কোনো খুঁত পেয়েছেন।', 'টানা ৩০ দিন “রবিবার থেকে ধরব” বলা সম্পূর্ণ নিষেধ।'],
    },
    {
      hint: 'guitar,গিটার',
      en: ['Desertion of a Guitar', 'Bought to change your life, it now serves as a respected place to hang shirts.', 'Learn one whole song and play it to the most blunt person in your family.'],
      bn: ['গিটার পরিত্যাগ', 'জীবন বদলাতে কেনা গিটার এখন শার্ট ঝোলানোর একটি সম্মানিত স্থান।', 'একটা গান পুরোটা তুলে বাসার সবচেয়ে ঠোঁটকাটা মানুষকে শোনাবেন।'],
    },
    {
      hint: 'course,কোর্স',
      en: ['Stockpiling of Online Courses', 'Nine courses were bought with real passion. Average progress: the welcome video.', 'Watch lesson two of any one course standing up, as a mark of respect.'],
      bn: ['অনলাইন কোর্স মজুতদারি', 'বিপুল উৎসাহে নয়টা কোর্স কিনেছেন। গড় অগ্রগতি: স্বাগত ভিডিও পর্যন্ত।', 'যেকোনো একটা কোর্সের দ্বিতীয় লেকচার সম্মান জানিয়ে দাঁড়িয়ে দেখবেন।'],
    },
    {
      en: ['Matters of Self-Improvement', 'Your plans to become better have been entered into evidence and handled gently.', 'Pick one goal you can finish before the kettle boils, then finish it.'],
      bn: ['আত্মোন্নয়ন সংক্রান্ত মামলা', 'আপনার মহৎ পরিকল্পনাগুলো প্রমাণ হিসেবে জমা হয়েছে। আদালত খুব সাবধানে ধরছে।', 'চায়ের পানি ফোটার আগেই শেষ করা যায় এমন একটা লক্ষ্য ঠিক করে শেষ করবেন।'],
    },
    {
      en: ['Offences Against the Future', 'The future you was asked to comment and has requested not to be involved.', 'Write a short letter to yourself for next December with no promises in it.'],
      bn: ['ভবিষ্যতের বিরুদ্ধে অপরাধ', '“ভবিষ্যতের আপনি”র মন্তব্য চাওয়া হয়েছিল। তিনি এসবে জড়াতে চান না।', 'সামনের ডিসেম্বরে পড়ার জন্য নিজেকে ছোট একটা চিঠি লিখবেন, তাতে কোনো প্রতিজ্ঞা থাকবে না।'],
    },
    {
      en: ['Conduct Concerning Ambition', 'His Lordship admires the ambition and would now like to see its papers.', 'With a clock as witness, give any one ambition ten honest minutes today.'],
      bn: ['উচ্চাকাঙ্ক্ষাঘটিত আচরণ', 'জজ সাহেব আপনার উচ্চাকাঙ্ক্ষার প্রশংসা করেছেন এবং এবার তার কাগজপত্র দেখতে চেয়েছেন।', 'ঘড়িকে সাক্ষী রেখে আজই যেকোনো একটা স্বপ্নের পেছনে পুরো দশ মিনিট দেবেন।'],
    },
  ],
  other: [
    {
      en: ['An Offence Without a Name', 'The court has searched every law book and two cookbooks. Your deed appears in none.', 'Explain it all to the eldest person at home and accept their ruling.'],
      bn: ['নামহীন অপরাধ', 'আদালত সব আইনের বই, এমনকি রান্নার বইও ঘেঁটেছে। আপনার কীর্তি কোথাও নেই।', 'বাসার সবচেয়ে বড় মুরুব্বিকে ঘটনা খুলে বলে তাঁর রায় মাথা পেতে নেবেন।'],
    },
    {
      en: ['Bewildering a Sitting Judge', 'His Lordship has read your statement four times and removed his wig to think.', 'Draw the incident on paper and mark yourself clearly with an arrow.'],
      bn: ['বিচারককে বিভ্রান্ত করা', 'জজ সাহেব আপনার জবানবন্দি চারবার পড়ে এখন পরচুলা খুলে মাথা চুলকাচ্ছেন।', 'ঘটনাটা খাতায় এঁকে বোঝাবেন, ছবিতে নিজেকে তীর দিয়ে চিহ্নিত করবেন।'],
    },
    {
      en: ['Conduct Requiring a Second Wig', 'His Lordship has sent out for a fatter book, a spare wig and a cone of peanuts.', 'Tell it again at the next family gathering and take questions from the floor.'],
      bn: ['দুই পরচুলার মামলা', 'জজ সাহেব একটা মোটা বই, বাড়তি একটা পরচুলা আর এক ঠোঙা বাদাম আনতে পাঠিয়েছেন।', 'পরের পারিবারিক জমায়েতে ঘটনাটা আবার বলবেন এবং সবার প্রশ্নের উত্তর দেবেন।'],
    },
    {
      en: ['Troubling an Idle Court', 'The judge had nothing else today and still feels this could have waited.', 'Bring the bench a cup of tea with the sugar exactly right on the first attempt.'],
      bn: ['অলস আদালতকে বিরক্ত করা', 'জজ সাহেবের আজ আর কোনো কাজ ছিল না, তবু তাঁর মতে কথাটা পরে বললেও চলত।', 'জজ সাহেবের জন্য এক কাপ চা আনবেন, চিনি প্রথমবারেই ঠিক হতে হবে।'],
    },
    {
      en: ['Originality in the First Degree', 'Most people confess the same few things. You went to the trouble of inventing a new one.', 'Re-enact the whole incident before your family, slowly, with sound effects.'],
      bn: ['অভিনব অপরাধ আবিষ্কার', 'সবাই ঘুরেফিরে একই কয়েকটা দোষ করে। আপনি কষ্ট করে নতুন একটা বানিয়েছেন।', 'সাউন্ড ইফেক্টসহ পুরো ঘটনাটা পরিবারের সামনে ধীরে ধীরে অভিনয় করে দেখাবেন।'],
    },
    {
      en: ['Creating Work for the Clerk', 'The clerk tried to file this under three headings and has now gone home.', 'Design a neat label for this offence and stick it on your own notebook.'],
      bn: ['পেশকারের কাজ বাড়ানো', 'পেশকার বিষয়টা তিন খাতায় তোলার চেষ্টা করে এখন বাড়ি চলে গেছেন।', 'এই অপরাধের একটা সুন্দর লেবেল বানিয়ে নিজের খাতায় সেঁটে রাখবেন।'],
    },
    {
      hint: 'lie,lied,lying,mittha,mithya,মিথ্যা',
      en: ['Manufacture of an Untrue Story', 'Your account had a beginning and a middle. It had little to do with what happened.', 'Give that person the true version over tea, from the very first scene.'],
      bn: ['বানোয়াট গল্প রচনা', 'আপনার গল্পে শুরু ছিল, মাঝখানও ছিল। শুধু আসল ঘটনার সঙ্গে মিল ছিল সামান্য।', 'যাকে বলেছিলেন, তাকে চা খাওয়াতে খাওয়াতে আসল ঘটনাটা শুরু থেকে বলবেন।'],
    },
  ],
};

export const SERIOUS_MESSAGE: Record<Lang, string> = {
  en: 'The court is setting this one aside. It sounds heavy, and you deserve a real person beside you. Please talk to someone you trust, or contact local emergency or support services.',
  bn: 'এই বিষয়টা আদালত সরিয়ে রাখছে। শুনে মনে হচ্ছে ব্যাপারটা কষ্টের, আর এমন সময়ে পাশে একজন মানুষ থাকা দরকার। ভরসার কারও সঙ্গে কথা বলুন, অথবা স্থানীয় জরুরি বা সহায়তা সেবায় যোগাযোগ করুন।',
};
