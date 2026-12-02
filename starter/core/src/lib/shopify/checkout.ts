/* Checkout links.

   Shopify issues cart.checkoutUrl on the store's PRIMARY domain. Once the live
   domain points at this site, that URL would land here and 404. The
   myshopify.com host always reaches Shopify (it serves /checkouts/* itself and
   redirects /cart/c/* to the checkout domain, path and key intact), so a
   checkout link on the live domain is rewritten to it. Pass the live host(s). */
export function checkoutUrlFor(
  checkoutUrl: string | null | undefined,
  opts: { liveHosts?: string[]; shopifyHost?: string } = {},
): string | undefined {
  if (!checkoutUrl) return undefined;
  const { liveHosts = [], shopifyHost } = opts;
  if (!shopifyHost || liveHosts.length === 0) return checkoutUrl;
  try {
    const u = new URL(checkoutUrl);
    if (!liveHosts.includes(u.hostname.toLowerCase())) return checkoutUrl;
    u.hostname = shopifyHost;
    return u.toString();
  } catch {
    return checkoutUrl;
  }
}

/* The same checkout with Shop Pay already picked: keep the cart's link and its
   `key`, set payment=shop_pay. */
export function withShopPay(checkoutUrl: string): string {
  const url = new URL(checkoutUrl);
  url.searchParams.set('payment', 'shop_pay');
  return url.toString();
}
