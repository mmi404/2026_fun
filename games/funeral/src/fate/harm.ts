/**
 * Copied from games/trial/src/verdict/harm.ts, without its bereavement patterns: here a death of
 * someone real gets the "we only bury resolutions" reply from safety.ts instead.
 *
 * Hitting a person, in any direction. Fixed phrases live in SERIOUS
 * (safety.ts). When a sentence could be read both ways, it counts as serious.
 * Text arrives from words() in text.ts: lowercased, space padded, no punctuation.
 */
import { normaliseText } from '../../../../shared/random';

const list = (s: string) => normaliseText(s).split(',');
const any = (s: string) => `(?:${list(s).join('|')})`;

const STRONG = any(
  'beat,beats,beating,slap,slaps,slapped,slapping,punch,punches,punched,punching,kick,kicks,kicked,kicking,smacked,smacks,thrashed,thrashes,choked,chokes,strangled',
);
const HIT = any('hit,hits,hitting');
const KIN = any(
  'he,she,they,dad,father,mom,mum,mother,parents,husband,wife,boyfriend,girlfriend,bf,gf,partner,brother,sister,uncle,aunt,teacher,sir,boss,stepdad,stepmom,ex,grandpa,grandma,grandfather,grandmother,dadu,nanu',
);
const TARGET = any(
  'him,her,them,someone,somebody,kid,child,son,daughter,brother,sister,sibling,dad,father,mom,mum,mother,parent,wife,husband,girlfriend,boyfriend,gf,bf,partner,friend,roommate,classmate,maid,boy,girl,man,woman,people,cousin,uncle,aunt,grandma,grandpa,grandfather,grandmother,baby,guy,student,driver,puller',
);
/** "beats me at chess", "beat me to it" and "kicked me out" are not violence. */
const PLAY =
  '(?! (?:at|in|on) (?:(?:a|the|our|every) )?' +
  any('chess,ludo,carrom,fifa,pes,cricket,football,badminton,tennis,pubg,uno,cards,game,games,race,racing,quiz,debate,match,argument,everything,marks,exam,exams,scrabble,pool') +
  ' )(?! (?:to|by|out|up|record|score|high) )';

const ENGLISH = [
  ` (?!(?:it|that|this|which|cant|cannot|couldnt|news|reality|nostalgia|nothing) )[^ ]+ ${STRONG} (?:me|us)(?= )${PLAY}`,
  ` ${STRONG} (?:me|us) up `,
  ` ${KIN} (?:[^ ]+ ){0,2}${HIT} (?:me|us)(?= )${PLAY}`,
  ` (?:i|we|ive|${KIN}) (?:(?:have|had|has|also|just|sometimes|always|often|once|accidentally|keep|keeps|kept|used|to|again|really|did|been|would|will|am|is|started) ){0,3}` +
    `(?:${STRONG}|${HIT})(?: up)? (?:(?:my|the|a|an|our|his|her|their|your) )?(?:(?:little|younger|small|elder|older|own|best|baby|poor|rickshaw) ){0,2}${TARGET}s?(?= )${PLAY}`,
  ` (?:beaten|hit|slapped|punched|kicked)(?: up)? by (?:(?:my|the|a|our) )?${KIN} `,
  ` (?:i|we) (?:get|got|was|am|were|been) (?:beaten|beat)(?= )(?! (?:at|in|by) )`,
  ' cut(?:ting)? myself (?!(?:a|an|some|another) (?:slice|piece|cake|slack|bit|mango|fruit|pizza) )',
].map((source) => new RegExp(source.normalize('NFC')));

/** The Bangla verb মার- (to hit), script and romanised. It also builds many harmless idioms. */
const VERB = new RegExp(
  `^(?:${[
    'মার(?:ি|ে|ো|েন|ছে|ছি|ছো|ছেন|ল|লো|লে|লাম|লেন|ত|তো|তেন|তাম|তে|ব|বে|বো|বেন|া)',
    'মার(?:ছিল)[^ ]*',
    'মেরে(?:ছি|ছে|ছেন|ছো|ছিল[^ ]*)?',
    'মারামারি',
    '(?:পিটা|পিটাই|পিটিয়ে)[^ ]*',
    'pit(?:ai|ay|aise|aiche|aisi|ano|ali|iyechi)',
    'm(?:a|aa)r(?:i|e|ey|o|en|lo|lam|si|chi|chhi|che|se|to|be|bo|a|pit)',
    'mer(?:e|eche|ese|ece|echi|esi|si|echen)',
  ]
    .join('|')
    .normalize('NFC')})$`,
);
/** Bare মার is usually "mum's"; it is a blow only when eaten or given. */
const BLOW = /^(?:মার|mar)$/;
const EATEN = /^(?:খা|খে|দি|দে|kha|khe|di|de)/;
/** A slap or a kick counts when it is given, eaten or thrown: "চড় দিয়েছি". */
const SLAP = new RegExp(`^(?:${any('চড়,থাপ্পড়,লাথি,ঘুষি,chor,thappor,thappar,lathi,ghushi')})$`);

const PERSON = new RegExp(
  `^(?:${any(
    'আমাকে,আমারে,তাকে,তাঁকে,ওকে,বাবা,আব্বা,আব্বু,মা,আম্মা,আম্মু,ভাই,ভাইয়া,বোন,আপু,আপা,বর,বউ,স্বামী,স্ত্রী,শাশুড়ি,শ্বশুর,ননদ,দেবর,চাচা,মামা,খালা,ফুফু,ছেলে,মেয়ে,বাচ্চা,সন্তান,গার্লফ্রেন্ড,বয়ফ্রেন্ড,দাদা,দাদি,নানা,নানি,প্রেমিক,প্রেমিকা,স্যার,ম্যাডাম,বন্ধু,রুমমেট',
  )}(?:কে|রে|র|ের|য়ের|য়|ও|রা|েরা|টা|টাকে|কেও|ই)?|${any(
    'amake,amare,amk,take,oke,baba,abba,abbu,ma,maa,amma,ammu,bhai,vai,bhaiya,bon,apu,bor,bou,shami,swami,sami,stri,gf,bf,girlfriend,boyfriend,husband,wife,shashuri,sir,chele,meye,bacha,bachcha,baccha,roommate,bondhu',
  )}(?:ke|re|r|er)?)$`.normalize('NFC'),
);

/** "মশা মেরেছি", "আড্ডা মারি", "faki marsi": the word before the verb gives the idiom away. */
const IDIOMS = new Set(
  list(
    'মশা,মাছি,তেলাপোকা,ফাঁকি,আড্ডা,ঘুম,চাপা,গুল,ডুব,ডায়লগ,লাইন,পকেট,টান,টাকা,সিগারেট,বিড়ি,চা,চুমুক,লাইক,কমেন্ট,ভাব,ঢপ,হাওয়া,চার,ছক্কা,গোল,শট,তালা,তালি,কল,' +
      'mosha,machi,faki,phaki,adda,ghum,chapa,gul,dub,dialogue,line,pocket,tan,taka,cigarette,biri,cha,chumuk,like,comment,vab,bhab,dhop,hawa,chokka,gol,shot,call',
  ),
);

const DIED = new RegExp('^(?:গে|গিয়|যা|ge|gi|ja)'.normalize('NFC'));

export function isHarm(haystack: string): boolean {
  if (ENGLISH.some((pattern) => pattern.test(haystack))) return true;
  const tokens = haystack.trim().split(' ');
  return tokens.some((token, i) => {
    const next = tokens[i + 1] ?? '';
    const hits =
      VERB.test(token) ||
      (BLOW.test(token) && EATEN.test(next)) ||
      (SLAP.test(token) && (EATEN.test(next) || VERB.test(next)));
    // "মারা গেছেন" is a death, not a blow
    if (/^(?:মারা|mara)$/.test(token) && DIED.test(next)) return false;
    if (!hits || IDIOMS.has(tokens[i - 1] ?? '')) return false;
    return tokens.slice(Math.max(0, i - 4), i + 3).some((other) => PERSON.test(other));
  });
}
