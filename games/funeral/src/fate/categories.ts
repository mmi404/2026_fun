/** Syntax is explained in text.ts. English, romanised Bangla, then Bangla script. */
import { compile, count, words } from './text';

/** The order here breaks ties. */
const TOPICS = {
  learning:
    'learn,learning,guitar,piano,violin,drum,ukulele,flute,tabla,harmonium,language,spanish,french,japanese,german,korean,arabic,english,ielts,code,coding,programming,python,paint,painting,draw,drawing,sketch,photography,drive,driving,swim lessons,skill,course,dance,dancing,sing,singing,knit,pottery,chess,calligraphy,duolingo,freelancing,design,editing,' +
    'shikh*,shekha,shikhbo,' +
    'শিখ,শেখা,শেখার,গিটার,পিয়ানো,বাঁশি,তবলা,হারমোনিয়াম,ভাষা,ইংরেজি,আইইএলটিএস,কোডিং,প্রোগ্রামিং,আঁকা,আঁকব,ছবি আঁক,ড্রয়িং,সাঁতার শেখ,ড্রাইভিং,গান শেখ,কোর্স',
  reading:
    'read,reading,book,novel,library,pages,chapter a day,kindle,newspaper,poetry,poem,journal,diary,write,writing,' +
    'boi,boi porbo,uponnash,dairy likh*,' +
    'বই,উপন্যাস,কবিতা,পাঠ,পত্রিকা,লাইব্রেরি,ডায়েরি,ডায়েরী,লিখব,লেখালেখি',
  phone:
    'phone,mobile,scroll,scrolling,reel,tiktok,facebook,=fb,instagram,=insta,youtube,social media,screen time,screen,whatsapp,messenger,notification,always online,stay online,online game,gaming,video game,pubg,free fire,netflix,binge,series,snapchat,twitter,reddit,shorts,' +
    'phn,mobail,' +
    'ফোন,মোবাইল,স্ক্রল,=রিল,রিলস,ফেসবুক,ইউটিউব,ইনস্টাগ্রাম,টিকটক,সোশ্যাল মিডিয়া,অনলাইন,মেসেঞ্জার,=গেম,=গেমস,পাবজি,নেটফ্লিক্স,সিরিজ',
  love:
    'love,crush,=ex,girlfriend,boyfriend,=gf,=bf,relationship,dating,date night,propose,proposal,breakup,break up,move on,moving on,text back,texting,situationship,marriage,married,wedding,' +
    'prem,premer,biye,bhalobas*,valobas*,' +
    'প্রেম,ভালোবাস,ভালবাস,ক্রাশ,ব্রেকআপ,বিয়ে,রিলেশন,প্রপোজ,=এক্স,এক্সকে,এক্সের,টেক্সট,মেসেজ',
  money:
    'money,save,saving,savings,spend,spending,budget,shopping,shop,buy,buying,salary,debt,loan,borrow,invest,rich,expense,cart,daraz,foodpanda bill,earn,income,' +
    'taka,takar,poisa,khoroch,sonchoy,joma,' +
    'টাকা,পয়সা,বেতন,কেনাকাটা,শপিং,খরচ,=ধার,ধার কর,কিনব না,কিনবো না,সঞ্চয়,সঞ্চয়,=ঋণ,জমাব,জমাবো,আয়,বিনিয়োগ',
  gym:
    'gym,workout,work out,working out,exercise,jog,jogging,run,running,marathon,walk,walking,fitness,fit,yoga,treadmill,cycling,cycle,swim,swimming,football,cricket,badminton,steps,pushup,push up,plank,weights,lift,sports,healthy,get in shape,abs,' +
    'jim,byayam,beyam,dour*,hat*bo,hata,hatte,khelbo,' +
    '=জিম,জিমে,=জিমের,জিমে,ব্যায়াম,এক্সারসাইজ,ওয়ার্কআউট,দৌড়,হাঁটা,হাঁটব,হাঁটবো,হাঁটতে,ইয়োগা,যোগব্যায়াম,সাঁতার,সাইকেল,খেলাধুলা,ফুটবল,ক্রিকেট,ব্যাডমিন্টন,ফিট',
  sleep:
    'sleep,sleeping,bed,bedtime,alarm,snooze,wake,waking,get up,early riser,early bird,morning person,nap,insomnia,stay up,staying up,5am,6am,4am,' +
    'ghum*,uthbo,vor,bhore,rat jaga,raat jaga,rat jagbo,' +
    'ঘুম,অ্যালার্ম,বিছানা,রাত জাগ,রাত জেগে,ভোরে,ভোর,সকালে উঠ,সকালে ওঠ,তাড়াতাড়ি উঠ,তাড়াতাড়ি ঘুম',
  study:
    'study,studies,studying,exam,syllabus,assignment,homework,lecture,class,classes,semester,result,cgpa,gpa,university,varsity,college,school,thesis,revision,revise,textbook,bcs,admission,marks,grades,' +
    'porasuna,porashuna,porashona,porasona,pora lekha,poralekha,porte,porbo,porikkha,porikha,' +
    'পড়াশোনা,পড়াশুনা,পড়ালেখা,=পড়া,=পড়ার,পড়তে,পড়ব,পড়বো,পরীক্ষা,সিলেবাস,অ্যাসাইনমেন্ট,ক্লাস,ভার্সিটি,কলেজ,স্কুল,রেজাল্ট,সেমিস্টার,হোমওয়ার্ক,থিসিস,বিসিএস,ভর্তি পরীক্ষা',
  food:
    'eat,eating,overeat,food,biryani,biriyani,kacchi,pizza,burger,fuchka,phuchka,=tea,=cha,coffee,sugar,sweets,mishti,chocolate,snack,cook,cooking,diet,junk,fast food,ice cream,chips,water,vegetable,fruit,breakfast,rice,lose weight,weight,calorie,vegan,vegetarian,salad,coke,soft drink,soda,' +
    'khai,khawa,khaowa,khabo,khabar,ranna,vat,bhat,' +
    'খাওয়া,খাব,খাবো,খেতে,খেয়ে,খাবার,বিরিয়ানি,কাচ্চি,ফুচকা,মিষ্টি,পিৎজা,বার্গার,=চা,চা খ,চা কম,কফি,চিনি,ডায়েট,রান্না,=ভাত,পানি,সবজি,শাক,ফল,নাশতা,ওজন',
  work:
    'work,office,job,boss,deadline,procrastinat*,postpone,later,delay,lazy,laziness,email,inbox,meeting,client,organise,organize,organised,organized,tidy,clean,cleaning,declutter,room,desk,laundry,schedule,routine,planner,to do list,on time,punctual,promotion,business,startup,project,' +
    'kaj,kajer,pore korbo,kalke korbo,olosh,alsemi,olshemi,gochano,guchabo,porishkar,' +
    '=কাজ,কাজটা,=কাজের,=কাজে,কাজগুলো,অফিস,ডেডলাইন,=বস,=বসের,আলসেমি,অলস,গড়িমসি,ফেলে রাখ,পরে করব,চাকরি,মিটিং,ইমেইল,গোছা,গুছি,গুছাব,পরিষ্কার,ঘর,টেবিল,রুটিন,সময়মতো,ব্যবসা,প্রজেক্ট',
};

export type Topic = keyof typeof TOPICS;
export type Category = Topic | 'general';

const topics = Object.entries(TOPICS).map(([name, list]) => [name as Topic, compile(list)] as const);

/** Most keyword matches wins; on a tie the earlier topic wins. */
export function categorise(text: string): Category {
  const haystack = words(text);
  let best: Category = 'general';
  let bestCount = 0;
  for (const [name, pattern] of topics) {
    const n = count(haystack, pattern);
    if (n > bestCount) {
      best = name;
      bestCount = n;
    }
  }
  return best;
}

/** The text without any topic word: what is left has to be plain too (see ask.ts). */
export const withoutTopics = (haystack: string): string =>
  topics.reduce((rest, [, pattern]) => rest.replace(pattern, ' '), haystack);
