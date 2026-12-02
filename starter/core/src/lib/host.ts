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
   A review host is never public, even if NEXT_PUBLIC_SITE_URL is set to one. */
export function isPublicHost(host: string | null | undefined, siteUrl: string | undefined): boolean {
  if (!host || !siteUrl || isReviewHost(host)) return false;
  let site: string;
  try {
    site = new URL(siteUrl).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return false;
  }
  const name = host.toLowerCase().replace(/:\d+$/, '');
  return name === site || name === `www.${site}`;
}
