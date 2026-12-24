/** The address printed on share pictures. Leave empty to use the address the page is served from. */
export const SITE_ADDRESS = '';

export const siteAddress = (host: string = location.host): string => SITE_ADDRESS || host;
