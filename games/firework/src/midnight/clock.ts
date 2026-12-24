/** A clock that does not trust the phone: it can be corrected from a server's time. */
export interface Sample {
  /** Phone time when the request left and when the answer arrived, in ms. */
  sent: number;
  received: number;
  /** The server's time, in ms. */
  server: number;
}

/** The server is taken to have read its clock halfway through the round trip. */
export const offsetFrom = ({ sent, received, server }: Sample): number => server - (sent + received) / 2;

export interface Clock {
  now(): number;
  /** Keeps the sample with the shortest round trip. Returns whether the correction changed. */
  addSample(sample: Sample): boolean;
  readonly offset: number;
}

export function createClock(local: () => number = Date.now, tolerance = 0): Clock {
  let offset = 0;
  let best = 10000;
  return {
    now: () => local() + offset,
    get offset() {
      return offset;
    },
    addSample(sample) {
      const trip = sample.received - sample.sent;
      if (!Number.isFinite(sample.server) || trip < 0 || trip > best) return false;
      best = trip;
      const found = offsetFrom(sample);
      const next = Math.abs(found) <= tolerance ? 0 : found;
      const changed = next !== offset;
      offset = next;
      return changed;
    },
  };
}

/**
 * A sample from the Date header of any response from our own host. The header counts whole seconds
 * (so half a second is added) and a cached copy says in Age how old it is.
 */
export function sampleFromHeaders(headers: Headers, sent: number, received: number): Sample | null {
  const date = Date.parse(headers.get('date') ?? '');
  if (Number.isNaN(date)) return null;
  return { sent, received, server: date + 500 + Number(headers.get('age') ?? 0) * 1000 };
}

/** ?now=2027-01-01T00:00:00+06:00 starts a pretend clock there. Test hosts only. */
export function pretendStart(search: string): number | null {
  const raw = new URLSearchParams(search).get('now');
  if (!raw) return null;
  // an unescaped + arrives as a space
  const at = Date.parse(raw.replace(' ', '+'));
  return Number.isNaN(at) ? null : at;
}
