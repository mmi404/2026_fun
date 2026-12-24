/** SERVER ONLY. The request checks of the series' Worker (server/http.ts), repeated here so that
    this game builds and tests on its own. */
export const MAX_BODY = 2048;

export function reply(data: object, status = 200, headers: Record<string, string> = {}): Response {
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

export function sameOrigin(request: Request): boolean {
  const site = request.headers.get('Sec-Fetch-Site');
  return site ? site === 'same-origin' : request.headers.get('Origin') === new URL(request.url).origin;
}

/** The body as text, or nothing if it is longer than the limit (read no further than that). */
export async function readBody(request: Request, limit = MAX_BODY): Promise<string | undefined> {
  if (Number(request.headers.get('Content-Length') ?? 0) > limit) return undefined;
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
      return undefined;
    }
    text += decoder.decode(value, { stream: true });
  }
}
