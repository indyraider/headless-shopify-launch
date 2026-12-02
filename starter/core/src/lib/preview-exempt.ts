/* Paths the preview password and the holding page must not block: server-to-server
   calls from Shopify (webhook) or a scheduler (cron). They have no browser and no
   password, so a 401 would silently stop cache refreshes. Each route verifies its
   own secret, so exempting it gives nothing away.

   Exact match, not a prefix: a path is a string, and "/api/x/../../y" starts with
   an exempt prefix while pointing somewhere else. */
const EXEMPT = new Set([
  '/api/revalidate/shopify',
  /* Add-on webhooks, listed here so two add-ons never fight over this file. A path
     with no route behind it is a plain 404. Each of these routes checks its own secret. */
  '/api/revalidate/sanity', // sanity add-on
  '/api/search/sync/shopify', // search add-on
]);

/* Add your own cron paths here (for example '/api/cron/refresh'). */
export function isPreviewExempt(pathname: string): boolean {
  return EXEMPT.has(pathname);
}
