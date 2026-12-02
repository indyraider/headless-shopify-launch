/* Where sign-in sends the browser. Pure functions, no Next imports beyond a type. */

type Req = { nextUrl: { origin: string; hostname: string } };

/* The origin every OAuth value is built from. Pinned to NEXT_PUBLIC_SITE_URL, not the request host:
   a Vercel deployment also answers on build-specific hostnames, and a redirect_uri nobody registered
   comes back from Shopify as "redirect_uri mismatch". Hosts listed in AUTH_OWN_ORIGIN_HOSTS
   (comma separated, for example your preview host) sign in on their own origin, so register those too. */
export function siteOrigin(request: Req, env: Record<string, string | undefined> = process.env): string {
  const own = (env.AUTH_OWN_ORIGIN_HOSTS ?? '').split(',').map((h) => h.trim()).filter(Boolean);
  if (own.includes(request.nextUrl.hostname)) return request.nextUrl.origin;
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim();
  return configured ? new URL(configured).origin : request.nextUrl.origin;
}

/* Must match a "Callback URI" in Shopify admin > Headless > Customer Account API, character for character. */
export const callbackUri = (request: Req, env?: Record<string, string | undefined>) =>
  new URL('/api/auth/callback', siteOrigin(request, env)).toString();

/* Only ever send the visitor back to a path on this site. The URL parser decides, because browsers read
   "/\evil.example" as "//evil.example" and a string check misses such spellings. */
const PROBE = 'https://return.invalid';
export function safeReturnTo(value: string | null | undefined, fallback = '/account'): string {
  if (!value?.startsWith('/')) return fallback;
  const url = new URL(value, PROBE);
  const out = url.pathname + url.search + url.hash;
  // "/.//evil.example" normalises to the path "//evil.example", which a browser reads as another host.
  return url.origin === PROBE && !out.startsWith('//') ? out : fallback;
}

/* Login must start on the host the callback will return to, or the flow cookie (set on one host) is missing when
   Shopify sends the browser back to another. Returns the same path on siteOrigin() when this request came in on a
   different host, else null. The target is always the configured origin, never taken from the request. */
export function loginRedirectTarget(request: Req & { nextUrl: { pathname: string; search: string } }, env?: Record<string, string | undefined>): string | null {
  const site = siteOrigin(request, env);
  return site === request.nextUrl.origin ? null : new URL(request.nextUrl.pathname + request.nextUrl.search, site).toString();
}
