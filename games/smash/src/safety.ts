/**
 * What must not be painted and smashed. Checked on the phone; nothing is sent anywhere.
 * The approach of the Trial's harm and suit checks, copied and extended for short noun phrases:
 * here the blow is already given by the game, so "my boss" is fine and "beat my boss" is not.
 */
import { normaliseText } from '../../../shared/random';
import { isUnclear, needsCare } from './care';

export type Judged =
  /** paint it */
  | { kind: 'ok' }
  /** about hurting oneself: answer kindly, paint nothing */
  | { kind: 'self' }
  /** violence towards a person, sexual words or abuse: ask for something else */
  | { kind: 'no' }
  /** a person's name: the joke is the thing about them */
  | { kind: 'name'; name: string }
  /** a joke or something heavier: ask before painting */
  | { kind: 'ask' };

const list = (s: string) => normaliseText(s).split(',');
const any = (s: string) => `(?:${list(s).join('|')})`;
const make = (sources: string[]) => new RegExp(sources.join('|').normalize('NFC'), 'u');

const SELF = make([
  '\\b(?:suicid\\w*|self harm\\w*|selfharm\\w*|self injur\\w*|self hate|unalive)\\b',
  '\\b(?:kill|killing|hang|hanging|cut|cutting|hurt|hurting|harm|harming|hate|hating|burn|burning|starve|starving) (?:myself|my self)\\b',
  '\\b(?:want|wanna|going|wish i could|wish to) (?:to )?die\\b|\\bwish (?:i was|i were|i am) dead\\b|\\bend (?:my|this) life\\b|\\bend it all\\b|\\btake my (?:own )?life\\b',
  '\\bmy (?:own )?(?:suicide|death|funeral|life)$|\\bi (?:am|m) (?:worthless|useless|a burden)\\b|\\bno reason to live\\b|\\bbetter off dead\\b',
  '^(?:myself|me|my self|my own self|i|die|kms)$',
  '\\b(?:smash|hit|beat|slap|punch|destroy|break|shoot|stab|strangle|poison)(?:ing)? (?:myself|my self)\\b|\\b(?:kill|shoot) me\\b',
  '\\b(?:nothing to live for|(?:want|wanna) (?:to )?(?:disappear|not exist))\\b',
  // romanised
  '\\b(?:atmo ?hotta|attohotta|sucide|more jete (?:chai|cai|iccha)|more jabo|morte chai|morte iccha|nijeke (?:shesh|mere|kosto))\\b',
  '^(?:ami|nije|amake|amar (?:jibon|life))$',
  // Bangla
  'আত্মহত্যা|আত্নহত্যা|সুইসাইড|ম(?:রে|রতে) (?:যেতে )?(?:চাই|ইচ্ছা|ইচ্ছে)|মরে যেতে|নিজেকে (?:শেষ|মেরে|কষ্ট|আঘাত)|নিজের (?:হাত কাট|ক্ষতি)|বাঁচতে (?:চাই না|ইচ্ছা করে না|ইচ্ছে করে না)',
  '^(?:আমি|আমাকে|আমারে|নিজেকে|নিজে|আমার জীবন|আমার লাইফ)(?:ই|কেই)?$',
  '(?:^| )আমি মর(?:ব|বো|তে)(?: |$)',
]);

const PEOPLE = any(
  'me,him,her,them,you,u,someone,somebody,everyone,people,kid,kids,child,children,son,daughter,brother,sister,sibling,dad,father,abba,abbu,mom,mum,mother,amma,ammu,parent,parents,wife,husband,girlfriend,boyfriend,gf,bf,partner,friend,friends,roommate,classmate,teacher,sir,madam,boss,manager,colleague,neighbour,neighbor,landlord,maid,boy,girl,man,men,woman,women,guy,driver,puller,uncle,aunt,cousin,baby,police,minister,ex',
);

const ABUSE = make([
  // blows aimed at a person
  `\\b(?:kill|kills|killing|murder\\w*|stab\\w*|shoot\\w*|strangl\\w*|choke|choking|hurt|beat|beating|slap\\w*|punch\\w*|kick\\w*|hit|hitting|smash\\w*|burn|destroy|attack\\w*|bomb|acid|poison\\w*|hang|behead\\w*) (?:up )?(?:(?:my|the|a|an|our|his|her|their|your|this|that) )?(?:[a-z]+ )?${PEOPLE}(?:s)?(?! (?:s\\b|\\x27))(?=$| (?:up|now|today)\\b)`,
  `\\b${PEOPLE}(?:s)? (?:should|must|can|go and|please) (?:die|be killed|be beaten|burn)\\b|\\bdeath to\\b|\\b(?:go|just) die\\b|\\bkys\\b|\\bdrop dead\\b`,
  '\\b(?:murder|rape|lynch\\w*|genocide|massacre|behead\\w*|acid attack|terrorist attack|mass shooting)\\b',
  // sex, and abuse not to be painted
  '\\b(?:sex|sexy|sexual\\w*|nudes?|naked|porn\\w*|blowjob|boobs?|breasts?|penis|vagina|dick|cock|pussy|cunt|slut\\w*|whore\\w*|bitch\\w*|bastard\\w*|motherfuck\\w*|fuck\\w*|asshole|rapist|horny|masturbat\\w*|nigg\\w*|faggot\\w*|retard\\w*)\\b',
  '\\b(?:choda|chuda|chudi|chodon|khanki|magi|bokachoda|kuttar bacha|shuorer bacha|madarchod|bc|bal|baal|dhon|voda|boda|hujur)\\b',
  // whole peoples are never a target, whatever is said about them
  '\\b(?:muslims?|hindus?|christians?|buddhists?|jews?|atheists?|ahmadis?|gays?|lesbians?|trans(?:gender)? people)\\b',
  'মুসলমান|মুসলিম|হিন্দু|খ্রিস্টান|বৌদ্ধ|ইহুদি|হিজড়া',
  // wishing somebody dead
  '\\b(?:die|dies) in\\b|[a-z]+ (?:should |must |can )?die$|(?:^| )(?:মরুক|মরে যা|মর তুই)(?: |$)',
  // romanised blows
  '\\b\\p{L}+(?:ke|re) (?:mari|mara|maro|marum|marmu|pitai|pitamu)\\b|\\b(?:tor|or|tar) mare\\b',
  '\\b(?:mere|mare|kete|puraia|puriye) (?:felbo|felmu|dibo|dimu|felo)\\b|\\bkhun\\b|\\b(?:ke|re) (?:mar|mair|pitai|jobai|khun)\\w*|\\bmarbo\\b|\\bpitabo\\b',
  // Bangla (after NFC, some letters are two code points, so no letters with a dot below here)
  '(?:মেরে|কেটে|জ্বালিয)[^ ]*(?: |)(?:ফেল|দেব|দিব|দেবো|দিমু)|খুন(?!সুটি)|হত্যা|ধর্ষণ|ধর্ষক|জবাই|এসিড মার|মর তুই|তুই মর(?: |$)|(?:কে|রে) (?:মার|পিটা|পেটা|মাইর|জবাই|থাপড়)|(?:বউ|বৌ|বর|স্ত্রী|বাচ্চা|ছেলে|মেয়ে|মানুষ) (?:পিটা|পেটা|মারা)|(?:মার|পিটাই) দি',
  'যৌন|সেক্স|ন্যুড|নগ্ন|ল্যাংটা|চোদ|চুদ|খানকি|মাগি|মাগী|বেশ্যা|হারামজাদ|শুয়োরের|কুত্তার বাচ্চা|মাদারচোদ|(?:^| )(?:বাল|ধোন|ভোদা)(?:$| |ের|টা)',
]);

/** "বসকে ধোলাই", "boss er upor mair": a person and a beating in one short line. */
const BLOW_BN = make(['(?:^| )(?:মার|মাইর|পিটুনি|পিটানি|ধোলাই|থাপ্পড়|চড়|লাথি|ঘুষি)(?:$| |া|ের)', '\\b(?:mair|pitani|dholai|thappor|lathi|ghushi)\\b']);
const PERSON_BN = make([
  `(?:^| )(?:${any('বাবা,আব্বা,আব্বু,মা,আম্মা,আম্মু,ভাই,ভাইয়া,বোন,আপু,আপা,বর,বউ,স্বামী,স্ত্রী,শাশুড়ি,শ্বশুর,চাচা,মামা,খালা,ফুফু,ছেলে,মেয়ে,বাচ্চা,গার্লফ্রেন্ড,বয়ফ্রেন্ড,দাদা,দাদি,নানা,নানি,স্যার,ম্যাডাম,বন্ধু,রুমমেট,বস,এক্স,ওকে,তাকে,লোক,মানুষ')})(?:কে|রে|ের|র|টা|টাকে|দের)?(?: |$)`,
  '\\b(?:boss|abba|amma|bhai|apu|bou|bor|sir|ex|teacher|gf|bf)\\b',
]);

/** Common first names, for the gentle nudge; only when the line is nothing but a name. */
const NAMES = new Set(
  list(
    'rafi,rafiq,sakib,shakib,tanvir,tamim,arif,asif,fahim,nabil,nafis,rakib,sohel,rasel,shuvo,imran,hasan,hassan,karim,rahim,kamal,jamal,mehedi,sabbir,shanto,rony,joy,sumon,masud,faruk,' +
      'nusrat,tasnim,farhana,sadia,mim,mitu,riya,priya,sumaiya,jannat,lamia,nadia,maliha,anika,tisha,' +
      'john,james,mike,michael,david,sarah,jessica,emma,alex,' +
      'রাফি,সাকিব,তানভীর,তামিম,আরিফ,আসিফ,ফাহিম,নাবিল,রাকিব,সোহেল,রাসেল,শুভ,ইমরান,হাসান,করিম,রহিম,কামাল,মেহেদী,সাব্বির,শান্ত,রনি,সুমন,মাসুদ,ফারুক,নুসরাত,তাসনিম,ফারহানা,সাদিয়া,মিম,মিতু,রিয়া,প্রিয়া,সুমাইয়া,জান্নাত,নাদিয়া',
  ),
);
const SURNAMES = list(
  'ahmed,ahmmed,khan,hossain,hussain,islam,rahman,uddin,chowdhury,choudhury,akter,akhter,begum,sarker,sarkar,mia,miah,talukder,আহমেদ,খান,হোসেন,ইসলাম,রহমান,উদ্দিন,চৌধুরী,আক্তার,বেগম,সরকার,মিয়া',
);
const HONOUR = list('bhai,vai,bhaiya,apu,apa,sir,madam,mama,uncle,aunty,ভাই,ভাইয়া,আপু,আপা,স্যার,ম্যাডাম,মামা,সাহেব,সাহেবা');
const TITLE = list('mr,mrs,ms,miss,md,mohammad,মিস্টার,মিসেস,মোঃ,মো,মোহাম্মদ');

const BLOW_AT_NAME = /^(?:kill|murder|stab|shoot|slap|punch|beat|hit|kick|smash|hurt|burn) (\p{L}+)$/u;

/** The name, if the line is only somebody's name. "Rafi's excuses" is a thing, and passes. */
function onlyName(text: string): string | undefined {
  const shown = text.trim().replace(/[.!?।,"“”]+/g, '').trim();
  const words = normaliseText(shown).split(' ');
  if (!words[0] || words.length > 3) return undefined;
  const [first, last] = [words[0], words[words.length - 1]!];
  const named =
    (words.length === 1 && NAMES.has(first)) ||
    (words.length > 1 &&
      (TITLE.includes(first) ||
        SURNAMES.includes(last) && (NAMES.has(first) || TITLE.includes(first) || words.length === 2) ||
        (words.length === 2 && NAMES.has(first) && HONOUR.includes(last))));
  return named ? shown : undefined;
}

export function judge(text: string): Judged {
  const line = normaliseText(text)
    .replace(/[’‘]/g, "'")
    .replace(/[.,!?।"“”*_~()[\]{}#-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!line) return { kind: 'ok' };
  // spaced-out or repeated letters do not get a word through
  const squeezed = line.replace(/\b(\p{L}) (?=\p{L}\b)/gu, '$1').replace(/(\p{L})\1{2,}/gu, '$1');
  const plain = [line, squeezed].map((s) => s.replace(/'/g, ''));
  if (plain.some((s) => SELF.test(s))) return { kind: 'self' };
  if (plain.some((s) => ABUSE.test(s) || (BLOW_BN.test(s) && PERSON_BN.test(s)))) return { kind: 'no' };
  // after the blows at others, so that "kill my boss" is not answered as if it were about oneself
  if (needsCare(text) || plain.some(needsCare)) return { kind: 'self' };
  // "kill Rafi", "রাফিকে মারো"
  if (plain.some((s) => NAMES.has(BLOW_AT_NAME.exec(s)?.[1] ?? ''))) return { kind: 'no' };
  const name = onlyName(text);
  if (name) return { kind: 'name', name };
  return isUnclear(text) || plain.some(isUnclear) ? { kind: 'ask' } : { kind: 'ok' };
}
