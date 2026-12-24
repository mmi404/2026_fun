/**
 * What the share picture says. Pure: the caller brings the time, the order and the frozen list.
 * A number is printed only if the order book gave it.
 */
import type { Lang } from '../../../../shared/i18n';
import type { Kept } from '../keep';
import { messages } from '../messages';
import { midnights, travelAt } from '../midnight/midnight';
import { type FrozenSky, midnightOf, openZone, ZONE_IDS } from '../server/rules';
import { count, placeOf } from '../show/view';
import { type Key, strings } from '../strings';
import type { Card } from './card';

export interface Facts {
  kept: Kept;
  lang: Lang;
  now: number;
  /** The midnight's frozen list, or null if there is none to be had. Only read after midnight. */
  data: FrozenSky | null;
  rehearsal: boolean;
  /** The site's address as printed, or nothing. */
  address: string;
}

/** No one anywhere can order any more. */
export const bookShut = (now: number): boolean => openZone(ZONE_IDS[0]!, now) === null;

const list = midnights();

export function composeCard({ kept, lang, now, data, rehearsal, address }: Facts): Card {
  const t = (key: Key, values: Record<string, string> = {}) =>
    strings[lang][key].replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');
  const place = placeOf(kept.zone, lang);
  const stamp = kept.number === null ? '' : `${t('stampNo')} ${count(kept.number, lang)}`;
  const common = {
    lang,
    shell: kept.shell,
    invite: t(bookShut(now) ? 'cardClosed' : 'cardInvite'),
    address,
    mark: rehearsal ? t('rehearsal') : '',
  };
  const message = messages[lang][kept.message];
  if (midnightOf(kept.zone) > now)
    return {
      ...common,
      kind: 'plate',
      heading: t('cardTitle'),
      stamp,
      message,
      name: t(kept.shell),
      opens: t('cardOpens', { place }),
      date: t('cardDate'),
    };
  const total = !rehearsal && data ? data.total : 0;
  const one = total === 1;
  const key: Key = kept.number !== null ? (one ? 'countMineOne' : 'countMine') : one ? 'countOtherOne' : 'countOther';
  return {
    ...common,
    kind: 'sky',
    title: t('showTitle', { place }),
    total: total ? t(key, { n: count(total, lang) }) : '',
    who: kept.number === null ? t('noLine') : [t('yourLine'), stamp, place].join(' · '),
    message,
    others: total ? data!.draw.filter(([n]) => n !== kept.number).map(([, shell]) => shell) : [],
    travel: travelAt(midnightOf(kept.zone), list),
  };
}
