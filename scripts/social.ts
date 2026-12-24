/** Build-time page head: chat preview tags, and the page without its comments and indentation. */

export interface Social {
  title: string;
  description: string;
  /** path under the site root */
  image: string;
  alt: string;
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Chat apps need whole addresses, so without one the tags that carry an address are left out. */
export function socialTags(social: Social, path: string, site: string): string {
  const image = site && `${site}${social.image}`;
  const tags: [string, string, string][] = [
    ['name', 'description', social.description],
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'Goodbye 2026'],
    ['property', 'og:title', social.title],
    ['property', 'og:description', social.description],
    ['property', 'og:locale', 'en_US'],
    ['property', 'og:locale:alternate', 'bn_BD'],
    ...(site
      ? ([
          ['property', 'og:url', `${site}${path}`],
          ['property', 'og:image', image],
          ['property', 'og:image:type', 'image/jpeg'],
          ['property', 'og:image:width', '1200'],
          ['property', 'og:image:height', '630'],
          ['property', 'og:image:alt', social.alt],
          ['name', 'twitter:card', 'summary_large_image'],
          // title and description are read from the og: tags above
          ['name', 'twitter:image', image],
          ['name', 'twitter:image:alt', social.alt],
        ] as [string, string, string][])
      : []),
  ];
  return tags.map(([kind, key, value]) => `<meta ${kind}="${key}" content="${escape(value)}">\n`).join('');
}

/** Comments and indentation are for us, not for the phone. Line breaks stay, so spacing does too. */
export const slimHtml = (html: string): string =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\n\s+/g, '\n')
    // inside drawings a line break means nothing
    .replace(/<svg[\s\S]*?<\/svg>/g, (svg) => svg.replace(/>\n</g, '><'));

/** Every browser we serve reads woff2, so the older copies need not be named or shipped. */
export const woff2Only = (css: string): string => css.replace(/,\s*url\([^)]*\.woff\)\s*format\((['"])woff\1\)/g, '');
