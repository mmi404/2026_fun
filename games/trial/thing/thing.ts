/** Trial on the home page's table: the artist's sketch board, taped down, with his stick of charcoal. */
import '@fontsource/atma/bengali-700.css';
import '@fontsource/reenie-beanie/latin-400.css';
import type { Thing } from '../../../home/thing';
import './thing.css';
import sketch from './sketch.webp';

export const thing: Thing = {
  game: 'trial',
  name: { en: '2026 on Trial', bn: 'কাঠগড়ায় ২০২৬' },
  line: {
    en: 'Tell the judge what you did this year. He is waiting.',
    bn: 'এ বছর কী করেছেন বলুন। জজ সাহেব বসে আছেন।',
  },
  picture: { url: sketch, width: 560, height: 620 },
};
