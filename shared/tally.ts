/**
 * Counting on the page: numbers gather in memory and leave once, when the page is first hidden with
 * something to report. One request a visit, numbers only, nothing stored on the device, and nothing
 * at all for anyone who asks not to be tracked. No reply is read, so a missing server changes nothing.
 */

type Privacy = Navigator & { globalPrivacyControl?: boolean };

export const optedOut = (nav: Privacy): boolean => nav.doNotTrack === '1' || nav.globalPrivacyControl === true;

export function createTally<Name extends string>(game: string) {
  const counts: Partial<Record<Name, number>> = {};
  let sent = false;
  const off = optedOut(navigator);
  if (!off) {
    // pagehide covers browsers that close without saying "hidden" first
    const send = (event: Event) => {
      if (sent || (event.type !== 'pagehide' && document.visibilityState !== 'hidden')) return;
      if (!Object.values(counts).some(Boolean)) return;
      sent = true;
      try {
        navigator.sendBeacon?.(`/api/${game}/tally`, JSON.stringify(counts));
      } catch {
        // not counted
      }
    };
    addEventListener('visibilitychange', send);
    addEventListener('pagehide', send);
  }
  return {
    add(name: Name, n = 1): void {
      if (!off && !sent) counts[name] = Math.max(0, (counts[name] ?? 0) + n) || undefined;
    },
  };
}
