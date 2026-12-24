/** One object on the home page's table. Each game draws its own, in games/<name>/thing/. */
import type { Lang } from '../shared/i18n';

export interface Thing {
  /** folder name, and so the address; the object's styles use .thing-<game> */
  game: string;
  name: Record<Lang, string>;
  line: Record<Lang, string>;
  picture: { url: string; width: number; height: number };
}
