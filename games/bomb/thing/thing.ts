/** Pass the Bomb on the home page's table: a fat festival cracker with its matchbox label, and the
    paper slip that came with it. */
import '@fontsource/anek-bangla/bengali-800.css';
import '@fontsource/anek-bangla/latin-800.css';
import '@fontsource/bowlby-one/latin-400.css';
import type { Thing } from '../../../home/thing';
import './thing.css';
import cracker from './cracker.webp';

export const thing: Thing = {
  game: 'bomb',
  name: { en: 'Pass the Bomb', bn: 'পাস দ্য বোম' },
  line: {
    en: 'A cracker game. Answer quickly, then make it a friend’s problem.',
    bn: 'পটকার গেম। চটপট জবাব দাও, তারপর বন্ধুর ঘাড়ে চাপাও।',
  },
  picture: { url: cracker, width: 560, height: 420 },
};
