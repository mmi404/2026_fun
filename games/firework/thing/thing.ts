/** One Global Firework on the home page's table: a thread-bound catalogue lying open at a plate. */
import '@fontsource/shippori-mincho/latin-500.css';
import type { Thing } from '../../../home/thing';
import './thing.css';
import plate from './plate.webp';

export const thing: Thing = {
  game: 'firework',
  name: { en: 'One Global Firework', bn: 'এক পৃথিবী, এক আতশবাজি' },
  line: {
    en: 'One numbered shell, sent up at your own midnight.',
    bn: 'নম্বর দেওয়া একটি বাজি, উঠবে আপনার মাঝরাতে।',
  },
  picture: { url: plate, width: 480, height: 448 },
};
