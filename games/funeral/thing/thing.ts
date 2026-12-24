/** Resolution Funeral on the home page's table: the specimen mourning card itself. */
import '@fontsource/old-standard-tt/400.css';
import '@fontsource/pirata-one/400.css';
import type { Thing } from '../../../home/thing';
import './thing.css';
import card from './card.webp';

export const thing: Thing = {
  game: 'funeral',
  name: { en: 'Resolution Funeral', bn: 'সংকল্পের শেষ বিদায়' },
  line: {
    en: 'One of yours did not make it. Give it a proper card.',
    bn: 'আপনার একটি সংকল্প টেকেনি। তাকে যথাযথ বিদায় দিন।',
  },
  picture: { url: card, width: 558, height: 750 },
};
