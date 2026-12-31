// Where a visitor goes after signing in. Only a path inside this app is ever accepted: the value arrives from
// the query string, so anything a URL parser would read as another site has to be refused.

const BASE = 'https://lumora.invalid';

export function safeReturnPath(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith('/')) return null;
  // The parser applies the browser's own rules: "/\evil.com" and "//evil.com" both become another origin.
  const url = new URL(raw, BASE);
  if (url.origin !== BASE) return null;
  const path = url.pathname + url.search + url.hash;
  // "/..//evil.com" stays same-origin here but would be protocol-relative when navigated to.
  if (path.startsWith('//')) return null;
  // Returning to an entry page would loop.
  if (/^\/sign-(in|up)(\/|$)/.test(url.pathname)) return null;
  return path;
}

/** `?redirect=` (pricing, career) first, then the page a route guard turned the visitor away from. */
export function returnPathFor(location: { search: string; state?: unknown }): string | null {
  const from = (location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null)?.from;
  return (
    safeReturnPath(new URLSearchParams(location.search).get('redirect')) ??
    safeReturnPath(from?.pathname ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}` : null)
  );
}

export const withReturn = (path: string, returnPath: string | null) =>
  returnPath ? `${path}?redirect=${encodeURIComponent(returnPath)}` : path;
