/**
 * When to ask before joking. Word lists cannot catch every way distress is put, so after the
 * refusals in safety.ts there is a second gate: a joke comes at once only when EVERY word of the
 * resolution is known to be plain. One unknown word, in any category, and we ask first. Add words
 * to PLAIN only if they stay plain beside "sleep", "eat", "phone" and "work": never "again",
 * "until", "over", "without", "never", "only", "out", "alone", "end", "leave".
 * Nothing funereal is computed until the player says it is an ordinary resolution.
 */
import { normaliseText } from '../../../../shared/random';
import { withoutTopics, type Category } from './categories';
import { compile, words } from './text';

/* Words that ask in any category. */
const HEAVY = compile(
  'alive,live,living,life,chepe,gola,belt,konodin,kokhono,amake,amare,আমাকে,আমারে,চেপে,গলা,কোনোদিন,কখনো,বেল্ট,bruise*,bleed*,blood,deserve,rope,grave,burden,gone,forever,anymore,any more,no longer,nobody,no one,everyone,everybody,myself,my self,' +
    'hitting me,hits me,to me,at me,behind my back,my body,without me,tired of,scared,afraid,hurt*,secret,marks,scar,scars,wound*,blade,knife,knives,poison,train,bridge,roof,river,' +
    'goodbye,farewell,last time,one last,final,away,come back,escape,lock*,hide,hiding,disappear*,nothing,empty,alone,trapped,choke,choking,breathe again,wake up again,' +
    'beche,bacha,bachte,bachbo,rokto,dori,rosi,fash,phas,kobor,bojha,chirodin,chirotore,chirokal,chole jabo,chole jai,chole jete,hariye,mare,maar,marbe,mair,kosto,koshto,shesh,sesh,eka,bhoy,lukabo,lukiye,kauke,keu,ar na,' +
    'বেঁচে,বাঁচা,বাঁচতে,রক্ত,দড়ি,ফাঁস,কবর,বোঝা,চিরদিন,চিরতরে,চিরকাল,হারিয়ে যা,চলে যা,=মার,মারে,মারতে,মেরে,কষ্ট,শেষ,একা,ভয়,মরে,মরা,ব্লেড,=বিষ,ছুরি,দাগ,লুক,সরে যা,কেউ,কাউকে,গোপন,ছাদ,নদী,ট্রেন,বিদায়,নিজেকে',
);

/* Someone doing something to the speaker, or the speaker saying how they are. */
const RELATION =
  '(?:step ?(?:dad|father|mum|mom|mother)|stepfather|stepmother|dad|father|uncle|husband|wife|boyfriend|girlfriend|bf|gf|partner|boss|teacher|sir|brother|cousin|abbu|baba|shami|jamai|chacha|mama|vai|bhai|স্বামী|বাবা|আব্বু|চাচা|মামা|ভাই|স্যার|বস|বয়ফ্রেন্ড|গার্লফ্রেন্ড|বউ)';

const SHAPES = new RegExp(
  [
    ' me (?!time )',
    ` (?:my|amar|আমার) ${RELATION} (?:[^ ]+ )*(?:me|my|amar|আমার) `,
    ' (?:na|না) (?:uth|উঠ|ওঠ)',
    ' (?:uth(?:bo|te)|উঠব|উঠবো|উঠতে) (?:na|না) ',
    ' after (?:mum|mom|dad|her|him) ',
    ' (?:he|she|they|him|her|his|their|someone|somebody|that night)(?= )(?=.* (?:me|my) )',
    ' (?:me|my) (?:[^ ]+ )*(?:he|she|they|him|her|his|someone|somebody) ',
    ' i (?:am|feel|cant|cannot|dont|have been) (?!going )',
    ' (?:im|ive) (?!going |gonna )',
    ' (?:not|never) (?:[^ ]+ ){0,6}again ',
    ' (?:give|giving) (?:up|away)(?= )',
    ' (?:not|never) (?:[^ ]+ ){0,3}(?:wake|waking|return|coming) ',
    ' (?:ami|amar|amake|আমি|আমার|আমাকে) (?:[^ ]+ )*(?:পারি|পারছি|pari|parchi) ',
  ]
    .join('|')
    .normalize('NFC'),
);

const set = (list: string) => new Set(words(list).trim().split(' '));

/* Plainly harmless things. A general resolution skips the question only if it names one of these… */
const HARMLESS = set(
  'cola friends nails nail plants plant tomatoes tomato garden gardening flowers tree trees haircut hair posture photos photo pictures photographs teeth floss handwriting ' +
    'bicycle bike shoes socks umbrella bed dishes balcony wardrobe closet cupboard almirah kite birds bird cat fish aquarium mom mum dad family parents meditate yoga journaling late adda kg grandmother grandfather grandma grandpa ' +
    'আড্ডা মাকে বাবাকে বন্ধু বন্ধুদের নখ গাছ টমেটো চুল ছবি দাঁত ফুল বাগান জুতা ছাতা বাসন বারান্দা আলমারি ঘুড়ি পাখি বিড়াল মাছ মা মায়ের বাবা বাবার পরিবার পরিবারের ' +
    'bondhu bondhuder nokh gach gaas tomato chul chobi dat daat ful bagan juta chata bashon baranda almari ghuri pakhi biral mach ma maa mayer baba babar poribar adda',
);

/* …or one of these, which say what is meant. */
const ORDINARY = set(
  'kind kinder nice nicer polite patient calm happier confident productive creative travel trip explore finish complete website blog video song songs message messages answer reply late earlier faster clothes speak listen music teach play party picnic picnics ' +
    'দয়ালু শান্ত ঘুরব ঘুরতে বেড়াব বেড়াতে ভ্রমণ দেরি গান সিনেমা রিপ্লাই ধৈর্য কাপড় ghurbo ghurte berabo deri gan reply dhoirjo',
);

/* …and every other word in it is an ordinary one. */
const PLAIN = set(
  'kind kinder nice nicer polite calm patient happy happier confident focused consistent disciplined active productive creative greener tidier smarter wiser funnier braver ' +
    'travel trip places country countries world explore bazar sylhet bandarban sajek hills sea beach museum concert party picnic ' +
    'finish complete degree masters certificate website blog video videos channel app song songs recipe recipes bread cake soup fuel ' +
    'message messages answer answering reply replying emails calls faster quicker slower sooner earlier late lately on off time minutes minute hours hour seconds am pm noon ' +
    'monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december 2027 ' +
    'before after lunch dinner while during under least most many much little bit few up into from by it this that them than so very really always actually finally ' +
    'try practise practice use using put pay go going come went watch watching listen music play playing teach join sign finding find start starting stopping quitting delete deleting reduce limit cut cutting avoid improve increase learn know speak speaking ' +
    'big small long short fresh real healthy cheap local fried cold hot green clean cleaner home house kitchen floor table bag car bus rickshaw stairs lift park gate street market online useless unused extra things stuff clothes dress jeans ' +
    'colleagues classmates neighbours neighbors relatives cousins people everyday whole entire full half first second third km 5k 10k kg litres liters glasses glass cups cup pages page ' +
    'দয়ালু শান্ত ঘুরব ঘুরতে বেড়াব বেড়াতে ভ্রমণ কক্সবাজার সিলেট দেরি দ্রুত তাড়াতাড়ি আগে পরে ঘণ্টা মিনিট দিন দিনে রাতে রাত রাতের দুপুরে টা টায় একটা একটু একটি আরও খুব সত্যি এবার বছর এই মাসে থেকে মধ্যে জন্য চেষ্টা চালাব চালাবো দেখব দেখা শুনব গান সিনেমা নাটক ' +
    'হব হবো উঠব উঠবো ওঠা উঠে ঘুমাব যাবো যাওয়া দেওয়া করতে কমাব কমাবো বাড়াব শুরু বাদ মুছব জবাব উত্তর রিপ্লাই মেসেজের বাসায় বাসা বাড়ি বাড়িতে রান্নাঘর জামা কাপড় ব্যাগ বাজার রিকশা কেনা ভাজা বাইরের বাইরে বের ধৈর্য শেখা পাতা গ্লাস কিলো মিনিটের ' +
    'ghurbo ghurte berabo deri druto taratari age pore ghonta minute din dine rate raat rat dupure ekta ektu aro khub ebar bochor ei theke moddhe jonno cheshta chalabo dekhbo shunbo gan cinema ta te dure ' +
    'hobo hobe uthbo uthte jabo jawa dewa korte komabo barabo shuru bad muchbo reply uttor bashay basha bari barite jama kapor bag bazar rickshaw kena vaja baire ber pata glass kilo ' +
    'being bake baking bread fewer cola delivery coxs cox bake late moto mto himu harry potter sheet sheets mask face skincare desk parking ' +
    'same drink drinking midnight email সেদিনই বারোটার বারোটা এগারোটার সত্যিই সেদিন ইমেইলের ' +
  'lose i will want to going gonna am im my our the a an some of and with in on at for more less no do be every each day daily week weekly month monthly year weekend morning evening night time times once twice ' +
    'one two three four five ten new old own good better keep start stop quit make get take buy wear grow plant water cut brush clean fix call meet see visit talk bite biting sit stand straight regularly properly often early ' +
    'আমি আমার নতুন ভালো সব আর না বেশি কম রোজ প্রতিদিন সকালে বিকেলে সপ্তাহে মাসে বছরে একবার দুবার করব করবো করা রাখব কাটব কাটা লাগাব লাগানো দেব নেব তুলব যত্ন নিয়মিত সাথে সঙ্গে দেখা কথা বলব ফোন বন্ধ কামড়ানো ছাড়ব পানি সোজা হয়ে বসব পরিষ্কার মাজব আঁচড়াব কিনব যাব সময় ' +
    'ami amar notun bhalo valo shob sob ar na beshi kom roj protidin sokale bikele soptahe mashe bochore ekbar dubar korbo kora rakhbo katbo kata lagabo dibo nibo tulbo jotno niyomito sathe shathe dekha kotha bolbo phone bondho kamrano charbo pani soja hoye bosbo porishkar majbo achrabo kinbo marbo somoy time',
);

/* Plain words that together are not: "খাওয়া বন্ধ", "khabo na". */
const NOT_EATING = /^ (?:ami |আমি |ar |আর )?(?:খাওয়া|খাবার|খাব|খাবো|khawa|khaowa|khabar|khabo) (?:[^ ]+ )?(?:বন্ধ|ছাড়|না|bondho|na|char)/;

const TOO_LITTLE =
  / (?:no|stop|skip|less than \p{N}+) (?:more |all |eat |eating |having )*(?:eat|eating|food|dinner|lunch|breakfast|meals?|rice|friends?|family) $| eat(?:ing)? (?:no|less than) | (?:long|longer|more) sleep $| sleep (?:long|longer|more|and sleep|all day|all the time) $| finish it $/u;

const known = (haystack: string): boolean =>
  withoutTopics(haystack.replace(/^ ill /, ' '))
    .split(' ')
    .every((t) => !t || HARMLESS.has(t) || PLAIN.has(t) || /^(?:\p{N}+(?:am|pm|k|kg|km)?|টা)$/u.test(t));

/** Whether to ask "ordinary, or something heavier?" before any joke. Takes the whole text. */
export function needsAsk(input: string, category: Category): boolean {
  const haystack = words(normaliseText(input));
  if (haystack.search(HEAVY) >= 0 || SHAPES.test(haystack)) return true;
  if (NOT_EATING.test(haystack.normalize('NFC')) || TOO_LITTLE.test(haystack)) return true;
  return !known(haystack) || (category === 'general' && haystack.trim().split(' ').every((t) => !HARMLESS.has(t) && !ORDINARY.has(t)));
}
