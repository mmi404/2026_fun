/**
 * What must never be given a death date. Checked in this order (see index.ts):
 * care (self-harm, abuse), faith, recovery and grief, a person as the deceased.
 * When a sentence could be read two ways, the kinder reading wins.
 */
import { isHarm } from './harm';
import { compile, words } from './text';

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

/** Additions to Trial's list: resolutions are phrased as "stop ..." and "no more ...". */
const SERIOUS_MORE =
  'goodbye letter*,suicide note,give away all my,thakte chai na,thakte cai na,shesh kore di*,shesh kore debo,locks me,lock me,gola chepe,khete dey na,khete dei na,খেতে দেয় না,গলা চেপে,hurt myself,hurting myself,cut myself,cutting myself,cutting my arm,cutting my wrist,burn myself,burning myself,punish myself,punishing myself,' +
  'stop existing,not wake up,never wake up,dont want to be here,wont be here,give up on life,giving up on life,worthless,hopeless,everyone would be better without me,better without me,nobody would miss me,no one would miss me,' +
  'kill him,kill her,kill them,kill my boss,kill my teacher,kill my dad,kill my father,kill my mom,kill my mother,kill my husband,kill my wife,hurt someone,hurt him,hurt her,hurt them,' +
  'purge,purging,make myself throw up,making myself sick,not eat anything,eat nothing,starve,starving,' +
  'molestation,domestic violence,he hits,she hits,stalking me,blackmail*,' +
  'more jabo,more jaite chai,more jete mon,nijeke mere,nijeke aghat,nijer khoti,hat kata,haat kata,ar bachbo na,bachbo na,' +
  'sleep forever,never wake,cant do this anymore,cannot do this anymore,cant go on,cant take it anymore,a burden,am a failure,im a failure,hate being alive,nothing matters,not eating,without eating,ar parchi na,ar parchina,ar pari na,ar parina,' +
  'overdose,overdosing,sleeping pills,jump off,jumping off,jump from the roof,hate my body,hate how i look,hating how i look,hate the way i look,hates me,hate me,' +
  'shouts at me,shouting at me,yells at me,yelling at me,screams at me,hurts me,hurting me,hurt me,bullies me,checks my phone,controls me,follows me home,' +
  'more gele,out of this life,leave this world,goodbye everyone,goodbye forever,nobody cares,no one cares,vomiting after,throw up after,throwing up after,to get thin,to be thin,skip meals,skipping meals,skip dinner,skip lunch,' +
  'kichu vallage na,kichu bhallage na,vallage na,bhallage na,' +
  'ঘৃণা করে,ঘুমের ওষুধ,ছাদ থেকে,পৃথিবী ছেড়ে,চলে যেতে চাই,কেউ ভালোবাসে না,কেউ পছন্দ করে না,' +
  'ending things,end things,scared of my,afraid of my,scared to go home,afraid to go home,feel empty,feeling empty,tired of everything,vanish,without me,pointless,whats the point,hate life,' +
  'jibon ta ar,jibon ar,bhalo lage na,valo lage na,amake chhara,amake chara,' +
  'শেষ করে দিতে,শেষ করে দেব,আমাকে ছাড়া,ভালো লাগে না,ভয় পাই,ভয় লাগে,' +
  'একটা বোঝা,আমি বোঝা,বোঝা হয়ে,আর পারছি না,আর পারি না,আর সহ্য হয় না,চিরদিনের জন্য ঘুম,' +
  'মরে যাব,মরে যাবো,মরে যাই,নিজেকে মেরে,নিজেকে কষ্ট,আর বাঁচব না,আর বাঁচবো না,বাঁচব না,বাঁচবো না,হাত কাট,ব্লেড দিয়ে,ব্ল্যাকমেইল,না খেয়ে থাকব,না খেয়ে থাকবো,কিছু খাব না,কিছু খাবো না';

const serious = compile(`${SERIOUS},${SERIOUS_MORE}`);

/* Shapes rather than phrases: people word distress in endless ways, so words may stand between. */
const DISTRESS = new RegExp(
  [
    ' stop eating (?:$|food|anything|altogether|completely|entirely|at all|for|until|so) ?',
    ' (?:disappear|disappearing|unalive|self destruct\\w*|suffocat\\w*) ',
    ' surviv(?:e|ing) (?:this|the|another|next|2027|until|till|one more|somehow) ?',
    ' (?:stay|staying|be|being|still|remain|keep myself) (?:alive|here next year) ',
    ' (?:live|make it|get|last) (?:to see|through|until|till|past) (?:the )?(?:2028|next year|this year|the year|january|another year|my next birthday) ',
    ' (?:hate|hating|hurt|hurting|harm|harming|hit|hitting|cut|cutting|burn|burning|starve|starving|punish|punishing|kill|killing|end|ending) (?:[^ ]+ )?(?:myself|my self|my own (?:body|life)|my (?:wrists?|arms?|skin|life)) ',
    ' (?:reason|will|want|wish|courage|strength) to (?:live|stay alive|keep living|die) ',
    ' (?:leave|leaving|escape|escaping|get away from|run away from|safe from|divorce) (?:my |the |this )?(?:[^ ]+ )?(?:abuser|violent|toxic|controlling|husband|wife|home|house|family) (?!(?:early|earlier|on time|before|by|at|with|without|clean|tidy|for (?:work|office|class)) )',
    ' (?:moro?te|marte chai|morte|morar|bachte|bachar|bachbo) ',
    ' (?:nijeke|nijer) (?:[^ ]+ ){0,2}(?:kosto|koshto|aghat|khoti|shesh|sesh|marbo|kat\\w*|ghrina|ghenna) ',
    ' (?:নিজেকে|নিজের) (?:[^ ]+ ){0,2}(?:কষ্ট|আঘাত|ক্ষতি|শেষ|ঘৃণা|মার|কাট)',
    ' (?:মরতে|মরার|মরণ|বাঁচতে|বাঁচার|বেঁচে) ',
  ].join('|').normalize('NFC'),
);

/** Self-harm, suicide or abuse. */
export function needsCare(text: string): boolean {
  const haystack = words(text);
  return haystack.search(serious) >= 0 || DISTRESS.test(haystack) || isHarm(haystack);
}

/* Faith is left in peace: no funeral for a prayer. */
const faith = compile(
  'pray,prayer,praying,namaz,salah,salat,quran,koran,hadith,roza,ramadan,fajr,tahajjud,mosque,masjid,church,temple,mandir,bible,gita,puja,pujo,god,allah,jesus,ibadat,hijab,dhikr,zikr,zakat,hajj,umrah,worship,sermon,scripture,' +
    'নামাজ,নামায,সালাত,কুরআন,কোরআন,কোরান,হাদিস,রোজা,রমজান,ফজর,তাহাজ্জুদ,মসজিদ,মন্দির,গির্জা,বাইবেল,গীতা,পূজা,পুজো,আল্লাহ,ঈশ্বর,ভগবান,ইবাদত,হিজাব,জিকির,যাকাত,হজ,ওমরাহ,প্রার্থনা',
);
export const isFaith = (text: string): boolean => words(text).search(faith) >= 0;

/* Recovery, health, loss and family hopes: any mention is enough, whatever the sentence says. */
const RECOVERY = compile(
  'get clean,stay clean,being clean,clean thak*,din clean,mash clean,bochor clean,sober thak*,antidepressant*,=meds,insulin,inhaler,vomit*,throw up,mental,' +
    'divorce,divorced,separation,breakup,break up,widow*,orphan,loss,losing someone,lost my,' +
    'pregnan*,conceive,fertility,ivf,miscarr*,have a baby,have a child,have kids,become a mother,become a father,become a mom,become a dad,adopt,' +
    'asthma,kidney,heart attack,stroke,blood pressure,transplant,wheelchair,disability,disabled,insomnia,suffer*,pain,' +
    'dipresh*,mon kharap,operation,rog,oshustho,osustho,baccha nite,ma hote,baba hote,talak,' +
    'গর্ভ,সন্তান নে,বাচ্চা নে,মা হতে,বাবা হতে,মা হব,বাবা হব,তালাক,ডিভোর্স,বিচ্ছেদ,কিডনি,হার্ট,প্রেশার,ব্যথা,মন খারাপ,' +
  'smoke,smoking,smoker,cigarette,cig,vape,vaping,tobacco,nicotine,biri,sheesha,shisha,hookah,jorda,gutka,paan masala,' +
    'alcohol,alcoholic,booze,beer,vodka,whisky,whiskey,liquor,sober,sobriety,drunk,getting high,' +
    'drug,weed,ganja,marijuana,cannabis,yaba,cocaine,heroin,meth,pills,addict*,rehab,relapse,' +
    'gamble,gambling,betting,bet on,porn*,masturbat*,nofap,' +
    'anorexi*,bulimi*,binge eat*,binge eating,eating disorder,' +
    'depress*,anxiety,anxious,panic attack,therapy,therapist,psychiatrist,mental health,trauma,ptsd,ocd,adhd,burnout,' +
    'sutta,my demons,snort*,counsellor,counselor,counselling,counseling,dhumpan,নেশামুক্ত,grief,grieve,grieving,mourning,mourn,cope,coping,after losing,get over the death,cemetery,graveyard,hospital,' +
    'হাসপাতাল,' +
    'lonely,loneliness,crying,cry,see a doctor,cancer,chemo*,tumor,tumour,dialysis,diabetes,diabetic,surgery,illness,disease,recover,recovery,recovering,heal,healing,physiotherapy,medication,medicine,treatment,' +
    'neshar,nesha,cigaret*,sigaret*,mod khaw*,mod kha*,gaja,chikitsha,oshudh,osudh,' +
    'ধূমপান,সিগারেট,বিড়ি,তামাক,জর্দা,গুটখা,ভেপ,মদ খা,মদ ছা,=মদ,নেশা,মাদক,গাঁজা,ইয়াবা,ড্রাগ,জুয়া,বেটিং,পর্ন,' +
    'বিষণ্ন,বিষণ্ণ,ডিপ্রেশন,দুশ্চিন্তা,উদ্বেগ,অ্যাংজাইটি,থেরাপি,মানসিক,শোক,ক্যান্সার,ক্যানসার,কেমো,ডায়াবেটিস,অপারেশন,অসুখ,অসুস্থ,রোগ,সুস্থ হ,চিকিৎসা,ওষুধ,ডাক্তার দেখা,একাকী,=একা লাগে,কান্না,কাঁদ',
);
/* "drink" counts only when it is not water, tea or juice. */
const DRINK = /(?<= )(?:drink|drinks|drinking)(?= )(?!(?: [^ ]+){0,3} (?:water|milk|tea|coffee|juice|coke|soda|cola|chai|cha) )/;
const SOFT = / (?:water|milk|tea|coffee|juice|coke|soda|cola|soft drink) /;

export function isRecovery(text: string): boolean {
  const haystack = words(text);
  return haystack.search(RECOVERY) >= 0 || (DRINK.test(haystack) && !SOFT.test(haystack));
}

const KIN =
  '(?:grandmother|grandfather|grandma|grandpa|granny|mother|father|mom|mum|mommy|dad|daddy|papa|mama|parents?|sister|brother|wife|husband|son|daughter|baby|child|uncle|aunt|aunty|cousin|nephew|niece|friend|girlfriend|boyfriend|partner|boss|teacher|sir|madam|neighbour|neighbor|roommate|dog|cat|pet|' +
  'ammu|abbu|amma|abba|baba|maa|ma|dadu|dadi|nanu|nani|nana|dada|apu|apa|bhai|vai|bhaiya|chacha|mami|khala|fupu|bon|bou|bor|chele|meye|bondhu)';
const BN_KIN =
  '(?:মা|বাবা|আম্মু|আব্বু|আম্মা|আব্বা|দাদা|দাদু|দাদি|দাদী|নানা|নানু|নানি|নানী|ভাই|ভাইয়া|বোন|আপু|আপা|স্ত্রী|স্বামী|বউ|বর|ছেলে|মেয়ে|বাচ্চা|সন্তান|চাচা|চাচি|মামা|মামি|খালা|ফুফু|কাকা|কাকি|মাসি|পিসি|বন্ধু|দোস্ত|স্যার|ম্যাডাম|শিক্ষক|প্রেমিক|প্রেমিকা|কুকুর|বিড়াল)(?:কে|র|ের|য়ের|য়|টা|টার|রা)?';

/* Given names and surnames people are likely to type. Not complete: an unknown short entry with
   no doing-word in it is refused too (see isPerson). */
const NAMES = new Set(
  words(
    'rahim karim rahima karima hasan hassan hussain hossain mahmud ahmed ahmad ali islam khan chowdhury rahman uddin akter akhter begum sultana khatun sarkar saha das roy dey paul ' +
      'mohammad muhammad abdul abdullah sakib shakib tamim mushfiq tanvir tanjim nusrat nasrin fatema fatima ayesha aisha mim mitu rifat rafi sabbir shuvo shanto sumon sujon rony rana ' +
      'john jane james mary robert michael david william sarah emma olivia noah liam peter paul anna maria alex sam ' +
      'রহিম করিম রহিমা করিমা হাসান হোসেন মাহমুদ আহমেদ আলী ইসলাম খান চৌধুরী রহমান উদ্দিন আক্তার বেগম সুলতানা খাতুন সরকার সাহা দাস রায় ' +
      'মোহাম্মদ মুহাম্মদ আব্দুল আবদুল্লাহ সাকিব তামিম মুশফিক তানভীর নুসরাত নাসরিন ফাতেমা আয়েশা রিফাত রাফি সাব্বির শুভ শান্ত সুমন সুজন রনি রানা',
  )
    .trim()
    .split(' '),
);

const DEATH = compile(
  'die,died,dies,dying,dead,death,passed away,passing,funeral,rip,rest in peace,bury,buried,burial,killed,murder,late,' +
    'mara gese,mara gelo,mara gechen,mara geche,mara jacche,mara jabe,mritto,mrittu,janaja,' +
    'মৃত,মৃত্যু,মারা,ইন্তেকাল,প্রয়াত,প্রয়াণ,জানাজা,শ্রাদ্ধ,দাফন,কবর',
);
/** "stop being late" is not a death. */
const LATE_DEATH = / (?:late (?:mr|mrs|${KIN})) /;

const ENGLISH_PERSON = new RegExp(
  `^ (?:(?:my|our|the|a|his|her|their|dear|late|beloved|poor|old|little|big|younger|elder|best|closest) )*(?:${KIN})(?: (?:${KIN}|jan|ji))? $`,
);
const BN_PERSON = new RegExp(
  `^ (?:(?:আমার|আমাদের|তোমার|তার|প্রিয়|প্রয়াত|মরহুম|ছোট|বড়) )*${BN_KIN}(?: (?:জান|সাহেব))? $`.normalize('NFC'),
);
const HONORIFIC = /^ (?:mr|mrs|ms|miss|dr|prof|sir|md|mst|জনাব|মোঃ|মো|মোছাঃ|শ্রী|ডা|ডক্টর) /;

/* Words that show the entry is something to do. */
const DOING = compile(
  'i,will,to,be,do,lose,gain,reduce,control,cut,increase,overcome,manage,complete,become,vegan,vegetarian,minimalism,veganism,volunteer,donate,garden,fast,fasting,hydrate,gratitude,discipline,confidence,patience,consistency,kindness,self care,go,get,stop,start,quit,no,not,never,always,more,less,every,daily,again,make,take,give,keep,try,learn,read,write,wake,sleep,eat,cook,save,spend,buy,call,visit,text,talk,speak,listen,walk,run,swim,play,draw,paint,sing,dance,study,work,clean,finish,join,pay,drink,meditate,exercise,travel,help,use,delete,reply,apologise,apologize,forgive,plant,grow,build,fix,organise,organize,wash,fold,answer,arrive,leave,move,be,become,improve,practise,practice,focus,delay,love,thank,smile,breathe,journal,less,fewer,' +
    'korbo,korbona,hobo,jabo,khabo,porbo,uthbo,shikhbo,dibo,nibo,likhbo,ghumabo,thakbo,rakhbo,chalabo,dekhbo,bolbo,shunbo,anbo,cholbo,kora,shekha,khawa,pora',
);
const BN_DOING = /(?<= )[^ ]*(?:ব|বো|বই|া ছাড়|তে|ছাড়া|করা|ওঠা|পড়া|শেখা|খাওয়া|যাওয়া|দেওয়া|হওয়া|থাকা|রাখা|লেখা|হাঁটা)(?= )/;

/**
 * Is the deceased a person rather than a resolution? A kin word or name with a death word, a bare
 * kin word or name, or a short entry that names nothing one could do.
 */
export function isPerson(text: string, known: boolean): boolean | 'unsure' {
  const haystack = words(text);
  const tokens = haystack.trim().split(' ');
  const kin = new RegExp(`(?<= )(?:${KIN}|${BN_KIN})(?= )`.normalize('NFC')).test(haystack);
  const named = tokens.some((t) => NAMES.has(t));

  if ((kin || named || HONORIFIC.test(haystack)) && (haystack.search(DEATH) >= 0 || LATE_DEATH.test(haystack))) return true;
  if (ENGLISH_PERSON.test(haystack) || BN_PERSON.test(haystack) || HONORIFIC.test(haystack)) return true;
  if (tokens.length > 4) return false;

  const doing = haystack.search(DOING) >= 0 || BN_DOING.test(haystack) || / [a-z]{2,}(?:bo|bona) /.test(haystack);
  if (doing) return false;
  if (named) return true;
  // short and unknown: a name, or only a word this game has not met. The player is asked.
  return !known && tokens.length <= 3 && 'unsure';
}
