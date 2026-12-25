/**
 * Where the site lives. Normally set by the SITE_URL environment variable at build time
 * (docs/DEPLOY.md); this constant is the fallback, for example 'https://fun2026.example.workers.dev'.
 */
export const SITE_URL = '';

declare const __SITE_URL__: string | undefined;

const tidy = (url: string): string => url.trim().replace(/\/+$/, '');

/** The full address the site is built for, or nothing if none is set or it is not a web address. */
export function siteUrl(fromBuild?: string, fallback: string = SITE_URL): string {
  const url = tidy(fromBuild || '') || tidy(fallback);
  if (!url) return '';
  try {
    const { protocol, origin, pathname } = new URL(/^[a-z]+:\/\//i.test(url) ? url : `https://${url}`);
    return /^https?:$/.test(protocol) ? tidy(origin + pathname) : '';
  } catch {
    return '';
  }
}

declare const __OWN_SITE__: boolean | undefined;

/** Each game is its own website (scripts/build-site.mjs), so its page is the front page. */
export const gamePath = (path: string): string => (typeof __OWN_SITE__ === 'boolean' && __OWN_SITE__ ? '' : path);

const built = typeof __SITE_URL__ === 'string' ? __SITE_URL__ : '';

/** A test build's own address, which must never be printed on a picture. */
const local = (host: string): boolean =>
  /^(localhost|[^:]*\.localhost|127\.[\d.]+|0\.0\.0\.0|10\.[\d.]+|192\.168\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+|\[::1\])(:\d+)?$/i.test(host);

/** The address printed on share pictures: host and, where games share a site, path; no "https://". Or nothing. */
export function siteAddress(path = '', host: string = location.host, url: string = siteUrl(built)): string {
  const address = url ? url.replace(/^https?:\/\//, '') : host;
  return address && !local(address.split('/')[0]!) ? address + gamePath(path) : '';
}
