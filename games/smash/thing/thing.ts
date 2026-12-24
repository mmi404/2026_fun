/** Smash on the home page's table: a painted tin plate off the back of a rickshaw. */
import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/galada/bengali-400.css';
import '@fontsource/baloo-da-2/latin-700.css';
import '@fontsource/baloo-da-2/bengali-700.css';
import type { Thing } from '../../../home/thing';
import './thing.css';
import plate from './plate.webp';

export const thing: Thing = {
  game: 'smash',
  name: { en: 'Smash 2026', bn: 'ভাঙো ২০২৬' },
  line: {
    en: 'Paint your headache on it. Then break it.',
    bn: 'বছরের প্যারাটা লিখে দাও। তারপর ভাঙো।',
  },
  picture: { url: plate, width: 560, height: 420 },
};
