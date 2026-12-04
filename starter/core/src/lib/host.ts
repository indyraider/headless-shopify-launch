/* Which hosts are the live site and which are preview/review hosts.
   Pure and import-free so node --test can load it. */

export function isReviewHost(host: string | null | undefined): boolean {
  if (!host) return false;
  const name = host.toLowerCase().replace(/:\d+$/, '');
  return name === 'localhost' || name === '127.0.0.1' || name.endsWith('.vercel.app');
}

export function isVercelAppHost(host: string | null | undefined): boolean {
  return Boolean(host) && host!.toLowerCase().replace(/:\d+$/, '').endsWith('.vercel.app');
}

/* The customer-facing host, and the only one the preview password skips.
   A review host is never public, even if NEXT_PUBLIC_SITE_URL is set to one,
   with one exception: liveOnVercelApp (LIVE_ON_VERCEL_APP=true) for a shop that
   launches on its production *.vercel.app address before it has a domain. */
export function isPublicHost(
  host: string | null | undefined,
  siteUrl: string | undefined,
  liveOnVercelApp = false,
): boolean {
  if (!host || !siteUrl) return false;
  const name = host.toLowerCase().replace(/:\d+$/, '');
  let siteHost: string;
  try {
    siteHost = new URL(siteUrl).hostname.toLowerCase();
  } catch {
    return false;
  }
  /* Only that exact host opens. Every preview deployment has its own hostname,
     so previews stay behind the password. */
  if (liveOnVercelApp && isVercelAppHost(name) && name === siteHost) return true;
  if (isReviewHost(host)) return false;
  const site = siteHost.replace(/^www\./, '');
  return name === site || name === `www.${site}`;
}
