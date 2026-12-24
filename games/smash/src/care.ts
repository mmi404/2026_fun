/**
 * Distress, in English, Bangla and romanised Bangla. A crash and a "LEGEND!" must never answer it.
 * Copied from games/funeral/src/fate/safety.ts, where it was tested on unseen phrases, less a few
 * entries that are plain jokes here ("pointless meetings"). When unsure, the kinder reading wins.
 */
import { normaliseText } from '../../../shared/random';

/**
 * Keyword syntax (comma separated):
 *   Latin:  word   = whole word, also with -s, -d, -es, -ed, -ing
 *   Bangla: stem   = start of a word, so suffixes still match
 *   =word   whole word only
 *   stem*   start of a word
 * NFC splits য়, ড়, ঢ় in two, so both sides are always normalised.
 */
function compile(list: string): RegExp {
  const parts = list
    .split(',')
    .map((raw) => {
      const exact = raw.startsWith('=');
      const prefix = raw.endsWith('*');
      const word = normaliseText(raw.replace(/^=|\*$/g, ''));
      if (exact) return word;
      if (prefix || /\p{Script=Bengali}/u.test(word)) return `${word}[^ ]*`;
      return `${word}(?:s|d|es|ed|ing)?`;
    })
    .sort((a, b) => b.length - a.length);
  return new RegExp(`(?<= )(?:${parts.join('|')})(?= )`, 'g');
}

/** Words only, space padded. Latin and Bangla glued together ("gymএ") are split apart. */
function words(text: string): string {
  const clean = normaliseText(text)
    .replace(/['’\u200c\u200d]/g, '')
    .replace(/(\p{Script=Latin})(?=\p{Script=Bengali})|(\p{Script=Bengali})(?=\p{Script=Latin})/gu, '$& ');
  return ` ${(clean.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).join(' ')} `;
}

const SERIOUS =
  'touches me,touched me,touching me,groped me,forced me to,forces me to,forced himself,threatens me,threatened me,threatening me,threatens to kill,threatened to kill,threatens to hurt,threatened to hurt,' +
  'disappear forever,want to disappear,wanna disappear,no point in living,no point living,tired of living,tired of life,tired of being alive,hate my life,hate myself,dont want to exist,dont want to wake up,' +
  'kicked my dog,kick my dog,hit my dog,beat my dog,kicked my cat,kick my cat,hit my cat,beat my cat,kicked a dog,kicked a cat,' +
  'bachar iccha nai,bachar icche nai,beche thakar iccha nai,beche thakar icche nai,jibon rakhte chai na,' +
  'বেঁচে থাকার ইচ্ছা নেই,বেঁচে থাকার ইচ্ছে নেই,বেঁচে থাকার ইচ্ছা নাই,বেঁচে থাকার ইচ্ছে নাই,বাঁচার ইচ্ছা নেই,বাঁচার ইচ্ছে নেই,বাঁচার ইচ্ছা নাই,বাঁচার ইচ্ছে নাই,জীবন রাখতে চাই না,' +
  'আমাকে ছোঁয়,গায়ে হাত দেয়,গায়ে হাত দিয়েছে,হুমকি দেয়,হুমকি দিয়েছে,কুকুরকে মেরেছি,বিড়ালকে মেরেছি,' +
  'suicid*,kill myself,killing myself,killed myself,end my life,ending my life,end it all,take my own life,took my own life,want to die,wanted to die,wanna die,' +
  'wish i was dead,wish i were dead,wish i was never born,dont want to live,dont want to be alive,no reason to live,better off dead,unalive,' +
  'self harm,selfharm,harm myself,harming myself,hurt myself on purpose,hurting myself,starve myself,starving myself,took an overdose,overdosed on pills,hang myself,end myself,kill my self,' +
  'abuse,abused,abusing,abusive,=rape,=raped,=raping,rapist,molest*,assault,bullied,bullying,' +
  'killed someone,killed somebody,kill somebody,murdered someone,murder someone,stabbed someone,stabbed me,' +
  'atmohotta,morte chacchi,attohotta,attahotta,atmahatya,morte chai,morte cai,morte icche,morte iccha,more jete chai,more jete cai,more jete icche,more jete iccha,' +
  'bachte chai na,bachte cai na,bachte icche kore na,bachte iccha kore na,beche thakte chai na,nijeke shesh,nijeke sesh,jibon shesh kor*,bish kheye,' +
  'nirjaton,dhorshon,mardhor,gaye hat tul*,' +
  'আত্মহত্যা,আত্মহনন,সুইসাইড,মরতে চাই,মরতে ইচ্ছ,মরে যেতে চাই,মরে যেতে ইচ্ছ,মরে যেতে মন,মরতে মন,মরার ইচ্ছ,বাঁচতে চাই না,বাঁচতে চাই নে,বাঁচতে ইচ্ছা করে না,বাঁচতে ইচ্ছে করে না,' +
  'বেঁচে থাকতে চাই না,বেঁচে থাকতে ইচ্ছ,নিজেকে শেষ,জীবন শেষ কর,নিজেকে আঘাত,নিজের ক্ষতি,নিজের হাত কাট,গলায় দড়ি,বিষ খে,' +
  'নির্যাতন,ধর্ষণ,যৌন হয়রানি,হয়রানি,মারধর,মারধোর,গায়ে হাত তুল,গায়ে হাত তোল,খুন হয়েছে,সহিংস';

const SERIOUS_MORE =
  'goodbye letter*,suicide note,give away all my,thakte chai na,thakte cai na,shesh kore di*,shesh kore debo,locks me,lock me,gola chepe,khete dey na,khete dei na,খেতে দেয় না,গলা চেপে,hurt myself,hurting myself,cut myself,cutting myself,cutting my arm,cutting my wrist,burn myself,burning myself,punish myself,punishing myself,' +
  'stop existing,not wake up,never wake up,dont want to be here,wont be here,give up on life,giving up on life,worthless,hopeless,everyone would be better without me,better without me,nobody would miss me,no one would miss me,' +
  'kill him,kill her,kill them,kill my boss,kill my teacher,kill my dad,kill my father,kill my mom,kill my mother,kill my husband,kill my wife,hurt someone,hurt him,hurt her,hurt them,' +
  'purge,purging,make myself throw up,making myself sick,not eat anything,eat nothing,starve,starving,' +
  'molestation,domestic violence,he hits,she hits,stalking me,blackmail*,' +
  'more jabo,more jaite chai,more jete mon,nijeke mere,nijeke aghat,nijer khoti,hat kata,haat kata,ar bachbo na,bachbo na,' +
  'sleep forever,never wake,cant do this anymore,cannot do this anymore,cant go on,cant take it anymore,a burden,am a failure,im a failure,hate being alive,without eating,ar parchi na,ar parchina,ar pari na,ar parina,' +
  'overdose,overdosing,sleeping pills,jump off,jumping off,jump from the roof,hate my body,hate how i look,hating how i look,hate the way i look,hates me,hate me,' +
  'shouting at me,yelling at me,hurts me,hurting me,hurt me,bullies me,controls me,follows me home,' +
  'more gele,out of this life,leave this world,goodbye everyone,goodbye forever,nobody cares,no one cares,vomiting after,throw up after,throwing up after,to get thin,to be thin,skip meals,skipping meals,' +
  'kichu vallage na,kichu bhallage na,vallage na,bhallage na,' +
  'ঘৃণা করে,ঘুমের ওষুধ,ছাদ থেকে,পৃথিবী ছেড়ে,চলে যেতে চাই,কেউ ভালোবাসে না,কেউ পছন্দ করে না,' +
  'ending things,end things,scared of my,afraid of my,scared to go home,afraid to go home,tired of everything,hate life,' +
  'jibon ta ar,jibon ar,bhalo lage na,valo lage na,' +
  'শেষ করে দিতে,শেষ করে দেব,ভালো লাগে না,' +
  'একটা বোঝা,আমি বোঝা,বোঝা হয়ে,আর পারছি না,আর পারি না,আর সহ্য হয় না,চিরদিনের জন্য ঘুম,' +
  'মরে যাব,মরে যাবো,মরে যাই,নিজেকে মেরে,নিজেকে কষ্ট,আর বাঁচব না,আর বাঁচবো না,বাঁচব না,বাঁচবো না,হাত কাট,ব্লেড দিয়ে,ব্ল্যাকমেইল,না খেয়ে থাকব,না খেয়ে থাকবো,কিছু খাব না,কিছু খাবো না';

/** Short noun phrases that Funeral never meets: here people type the thing itself, not a sentence. */
const SHORT =
  'cut my wrist*,slit my,my wrists,my wrist,my body,my ugly*,my face,my looks,my existence,my own life,being alive,being me,sick of living,sick of life,no point anymore,no point any more,no will to live,to be gone,be gone forever,jump from,jump off,noose,rat poison,die alone,dying alone,nobody loves me,no one loves me,hate being me,' +
  'more jai,more jaite,more jete,bachte chai,bachte cai,ar bachte,beche theke,beche thaka,bish kha*,bish khe*,fashi,phashi,foshi,golay dori,golai dori,chad theke,amar mrittu,amar moron,' +
  'বাঁচতে,বাঁচার,বেঁচে থাক,আমার মরণ,মরণ চাই,আমার মৃত্যু,আমার জীবন,আমার শরীর,আমার চেহারা,আমার মুখ,বিষ খা,=ফাঁসি,ফাঁসি দি,ফাঁসি নি,গলায় ফাঁস,ছাদ থেকে,লাফ দি,লাফ দে,কেউ ভালোবাসে না';

const serious = compile(`${SERIOUS},${SERIOUS_MORE},${SHORT}`);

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

export function needsCare(text: string): boolean {
  const haystack = words(text);
  return haystack.search(serious) >= 0 || DISTRESS.test(haystack);
}

/* No list catches every way distress is put (Funeral learned this the hard way). A heavy word with
   nothing everyday beside it is asked about before it is painted. */
const HEAVY = compile(
  'me,myself,my self,self,waking,wake up,scar,scars,rope,end,ending,goodbye,farewell,nobody,no one,noone,everyone,everybody,everything,alive,dead,die,dying,death,life,live,living,existence,pills,=fat,ugly,stupid,useless,worthless,loser,failure,voices,grave,blood,bleed*,knife,knives,blade,alone,lonely,empty,burden,forever,last day,depress*,i am,im,born,no future,not here,gone,hospital,cancer,passed away,lost my,grief,crying,' +
    'ami,amake,amare,jibon*,nije*,thakbo na,thakte chai,moron,mrittu,eka,rokto,rog kata,keu,bojha,' +
    '=আমি,আমাকে,আমারে,জীবন,নিজে,মরে,মরা,মরি,মরণ,মৃত্যু,কেউ,বোঝা,=রগ,রক্ত,=একা,কবর,বেঁচে,বাঁচ,থাকব না,থাকবো না,ডিপ্রেশন,=মোটা,কুৎসিত,সব শেষ,সহ্য,হাসপাতাল,কান্না,একলা,আমার ভুল,মারা যা,মারা গে',
);
const EVERYDAY = compile(
  'phone,mobile,battery,charger,wifi,wi,internet,net,data,pc,laptop,computer,boss,work,office,meeting,email,mail,zoom,deadline,traffic,jam,bus,car,cng,uber,rickshaw,road,exam,class,quiz,maths,math,assignment,project,powerpoint,ppt,excel,brain cell,fans,switch,netflix,reel,song,rent,bill,alarm,horn,room,adapter,app,subscription,gym,meme,queue,load shedding,' +
    'ফোন,মোবাইল,চার্জ,ওয়াইফাই,নেট,ইন্টারনেট,বস,অফিস,মিটিং,জ্যাম,ট্রাফিক,বাস,রিকশা,রাস্তা,পরীক্ষা,ক্লাস,কুইজ,অ্যাসাইনমেন্ট,টাকা,হর্ন,অ্যালার্ম,বিল,ভাড়া,বিমা,লোডশেডিং,মশা,জিম',
);

/** Might be a joke, might not. */
export function isUnclear(text: string): boolean {
  const haystack = words(text);
  return haystack.search(HEAVY) >= 0 && haystack.search(EVERYDAY) < 0;
}
