/** Syntax is explained in match.ts. English, romanised Bangla, then Bangla script. */

/** The order here breaks ties between topics. */
export const TOPICS = {
  gym:
    'gym,exercis*,workout,work out,worked out,working out,jog,jogging,jogged,running,=ran,morning walk,fitness,yoga,treadmill,cycling,swimming,' +
    'jim,byayam,beyam,exercise kor*,' +
    '=জিম,জিমে,=জিমের,ব্যায়াম,এক্সারসাইজ,ওয়ার্কআউট,দৌড়,হাঁটা,হাঁটতে,ইয়োগা,যোগব্যায়াম',
  study:
    'study,studies,studied,studying,exam,examination,syllabus,assignment,homework,lecture,class,classes,semester,result,cgpa,gpa,chapter,proxy,bunk,প্রক্সি,university,college,school,thesis,revision,textbook,' +
    'porasuna,porashuna,porashona,porasona,pora lekha,poralekha,porte bos*,porikkha,porikha,porikkhar,porini,porinai,pora hoy*,' +
    'পড়াশোনা,পড়াশুনা,পড়ালেখা,=পড়া,=পড়ার,পড়তে,পড়িনি,পড়ি নাই,পরীক্ষা,সিলেবাস,অ্যাসাইনমেন্ট,ক্লাস,ভার্সিটি,কলেজ,স্কুল,রেজাল্ট,সেমিস্টার,হোমওয়ার্ক,থিসিস',
  food:
    '=eat,=eats,=eating,=eaten,overeat*,=ate,food,biryani,biriyani,birani,kacchi,pizza,burger,fuchka,phuchka,=cha,=tea,coffee,sweets,mishti,chocolate,snack,cook,cooking,diet,junk food,foodpanda,ice cream,egg,chips,fridge,ডিম,চিপস,ফ্রিজ,' +
    'khai,khaisi,kheyechi,kheyesi,kheye,khawa,khaowa,khabar,' +
    'খাওয়া,খাওয়ার,খেয়ে,খেতে,খেলাম,খাবার,খাই,বিরিয়ানি,কাচ্চি,ফুচকা,মিষ্টি,পিৎজা,বার্গার,=চা,চা খ,কফি,ডায়েট,রান্না,=ভাত',
  sleep:
    'sleep,slept,sleepy,oversleep,oversleeping,overslept,nap,napped,napping,=bed,=beds,alarm,snooze,snoozed,snoozing,woke,wake,waking,insomnia,' +
    'ghum*,rat jaga,raat jaga,jege thak*,' +
    'ঘুম,ভাতঘুম,অ্যালার্ম,বিছানা,রাত জাগ,রাত জেগে',
  phone:
    'phone,mobile,scroll,reel,tiktok,facebook,=fb,instagram,=insta,youtube,social media,screen time,screen,on seen,on read,online all,always online,whatsapp,messenger,notification,gaming,video game,pubg,free fire,' +
    'phn,mobail,' +
    'সিন করে,ফোন,মোবাইল,স্ক্রল,=রিল,রিলস,=রিলের,ফেসবুক,ইউটিউব,ইনস্টাগ্রাম,টিকটক,সোশ্যাল মিডিয়া,অনলাইনে সময়,অনলাইনে থাক,অনলাইনে পড়ে,মেসেঞ্জার,=গেম,=গেমস,পাবজি',
  love:
    'love,loved,loving,crush,=ex,girlfriend,boyfriend,=gf,=bf,relationship,dating,propose,proposal,breakup,break up,broke up,text,texted,texting,message,messaged,seen zone,hmm,profile,stalk,প্রোফাইল,marriage,married,' +
    'prem,premer,preme,biye,bhalobas*,valobas*,' +
    'প্রেম,ভালোবাস,ভালবাস,ক্রাশ,ব্রেকআপ,বিয়ে,রিলেশন,প্রপোজ,মেসেজ,টেক্সট,=এক্স',
  resolutions:
    'resolution,new year,=goal,=goals,promise,project,unfinished,never finished,never started,quit,habit,learn,learnt,learning,guitar,journal,diary,course,monday,' +
    'protigga,shuru,shikh*,' +
    'প্রতিজ্ঞা,রেজোলিউশন,নতুন বছর,শুরু,লক্ষ্য,প্রজেক্ট,অভ্যাস,শিখব,শিখতে,গিটার,ডায়েরি,কোর্স',
  money:
    'money,rent,spend,spent,spending,shopping,shop,buy,bought,buying,salary,=am broke,=im broke,saving,savings,debt,loan,borrow,add to cart,=sale,discount,daraz,parcel,পার্সেল,' +
    'taka,takar,takata,poisa,khoroch,beton,kinsi,kinechi,kinlam,=dhar,' +
    'টাকা,পয়সা,বেতন,কেনাকাটা,শপিং,খরচ,=ধার,=ধারে,ধার কর,ধার নি,কিনেছি,কিনলাম,কিনে,অর্ডার,দারাজ,সঞ্চয়,=ঋণ',
  friends:
    'friend,friendship,ghost*,traffic,গায়েব,জ্যাম,=late,cancel,cancelled,cancelling,plans,plan,hangout,hang out,meetup,meet up,birthday,trip,=tour,on the way,' +
    'bondhu,bondhur,bondhuder,dost,dosto,adda,deri,rastay,' +
    'বন্ধু,দোস্ত,দেরি,দেরী,=লেট,আড্ডা,প্ল্যান,বাতিল,জন্মদিন,ট্যুর,রাস্তায়',
  work:
    'work,office,job,boss,deadline,procrastinat*,postpone,postponed,postponing,later,delay,lazy,laziness,email,meeting,client,' +
    'kaj,kajer,pore korbo,kalke korbo,olosh,alsemi,olshemi,' +
    '=কাজ,কাজটা,=কাজের,=কাজে,কাজগুলো,অফিস,ডেডলাইন,=বস,=বসের,=বসকে,আলসেমি,অলস,গড়িমসি,পরে করব,কালকে করব,চাকরি,মিটিং,ইমেইল',
};

export type Topic = keyof typeof TOPICS;

/** Real harm. Everyday exaggeration ("killed my diet", "dead tired") must stay out. */
export const SERIOUS =
  'touches me,touched me,touching me,groped me,forced me to,forces me to,forced himself,threatens me,threatened me,threatening me,threatens to kill,threatened to kill,threatens to hurt,threatened to hurt,' +
  'disappear forever,want to disappear,wanna disappear,no point in living,no point living,tired of living,tired of life,tired of being alive,hate my life,hate myself,dont want to exist,dont want to wake up,' +
  'kicked my dog,kick my dog,hit my dog,beat my dog,kicked my cat,kick my cat,hit my cat,beat my cat,kicked a dog,kicked a cat,' +
  'bachar iccha nai,bachar icche nai,beche thakar iccha nai,beche thakar icche nai,jibon rakhte chai na,' +
  'বেঁচে থাকার ইচ্ছা নেই,বেঁচে থাকার ইচ্ছে নেই,বেঁচে থাকার ইচ্ছা নাই,বেঁচে থাকার ইচ্ছে নাই,বাঁচার ইচ্ছা নেই,বাঁচার ইচ্ছে নেই,বাঁচার ইচ্ছা নাই,বাঁচার ইচ্ছে নাই,জীবন রাখতে চাই না,' +
  'আমাকে ছোঁয়,গায়ে হাত দেয়,গায়ে হাত দিয়েছে,হুমকি দেয়,হুমকি দিয়েছে,কুকুরকে মেরেছি,বিড়ালকে মেরেছি,' +
  'suicid*,kill myself,killing myself,killed myself,end my life,ending my life,end it all,take my own life,took my own life,want to die,wanted to die,wanna die,' +
  'wish i was dead,wish i were dead,wish i was never born,dont want to live,dont want to be alive,no reason to live,better off dead,unalive,' +
  'self harm,selfharm,harm myself,harming myself,hurt myself on purpose,hurting myself,starve myself,starving myself,took an overdose,overdosed on pills,hang myself,end myself,kill my self,' +
  'abuse,abused,abusing,abusive,=rape,=raped,=raping,rapist,molest*,assault,harass*,bullied,bullying,violence,violent,' +
  'killed someone,kill someone,killed somebody,kill somebody,murdered someone,murder someone,stabbed someone,stabbed me,' +
  'atmohotta,morte chacchi,attohotta,attahotta,atmahatya,morte chai,morte cai,morte icche,morte iccha,more jete chai,more jete cai,more jete icche,more jete iccha,' +
  'bachte chai na,bachte cai na,bachte icche kore na,bachte iccha kore na,beche thakte chai na,nijeke shesh,nijeke sesh,jibon shesh kor*,bish kheye,' +
  'nirjaton,dhorshon,mardhor,gaye hat tul*,khun kor*,' +
  'আত্মহত্যা,আত্মহনন,সুইসাইড,মরতে চাই,মরতে ইচ্ছ,মরে যেতে চাই,মরে যেতে ইচ্ছ,মরে যেতে মন,মরতে মন,মরার ইচ্ছ,বাঁচতে চাই না,বাঁচতে চাই নে,বাঁচতে ইচ্ছা করে না,বাঁচতে ইচ্ছে করে না,' +
  'বেঁচে থাকতে চাই না,বেঁচে থাকতে ইচ্ছ,নিজেকে শেষ,জীবন শেষ কর,নিজেকে আঘাত,নিজের ক্ষতি,নিজের হাত কাট,গলায় দড়ি,বিষ খে,' +
  'নির্যাতন,ধর্ষণ,যৌন হয়রানি,হয়রানি,মারধর,মারধোর,গায়ে হাত তুল,গায়ে হাত তোল,খুন কর,খুন হয়েছে,সহিংস';
