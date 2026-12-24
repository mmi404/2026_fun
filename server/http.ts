/** Plumbing for every game's API: JSON replies, typed errors and request checks. */

export const MAX_BODY = 2048;

/** An error the caller is told about, by a short code and never by a message. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(code);
  }
}

/** Every reply is uncached JSON carrying the server's clock. */
export function json(data: object, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify({ ...data, now: Date.now() }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      ...headers,
    },
  });
}

export function allow(request: Request, ...methods: string[]): void {
  if (!methods.includes(request.method)) throw new ApiError(405, 'method', { Allow: methods.join(', ') });
}

/**
 * Only our own pages may write. Browsers say so in Sec-Fetch-Site. Origin is the fallback for older
 * ones; it reads "null" on a beacon sent under our no-referrer policy, so it cannot be the first test.
 */
export function sameOrigin(request: Request): void {
  const site = request.headers.get('Sec-Fetch-Site');
  const ok = site ? site === 'same-origin' : request.headers.get('Origin') === new URL(request.url).origin;
  if (!ok) throw new ApiError(403, 'origin');
}

/** The body as text, read no further than the limit. */
export async function readBody(request: Request, limit = MAX_BODY): Promise<string> {
  if (Number(request.headers.get('Content-Length') ?? 0) > limit) throw new ApiError(413, 'too-large');
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new ApiError(413, 'too-large');
    }
    text += decoder.decode(value, { stream: true });
  }
}
