/** Clock and sky overrides work only in development and on a local preview, never on the live site. */
export const isTestHost = (host: string = location.hostname, dev: boolean = import.meta.env.DEV): boolean =>
  dev || host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
