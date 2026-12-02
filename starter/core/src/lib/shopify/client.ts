import { SHOPIFY_DOMAIN, STOREFRONT_TOKEN, isShopifyConfigured } from '../env';

/* One version for the Storefront and Admin APIs. Each version is supported about 12 months, and a retired one is silently answered by the oldest supported version, so bump it here (one place) when starting a store. */
export const SHOPIFY_API_VERSION = '2026-10';

export class NotConfiguredError extends Error {
  constructor() {
    super('Shopify is not connected. Set NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN and NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN (see .env.example).');
  }
}

export async function shopifyFetch<T>({
  query,
  variables,
  cache = 'force-cache',
  tags,
}: {
  query: string;
  variables?: Record<string, unknown>;
  cache?: RequestCache;
  tags?: string[];
}): Promise<T> {
  if (!isShopifyConfigured()) throw new NotConfiguredError();

  /* One retry for reads, 300ms apart. Under a burst Shopify occasionally drops
     the socket, and without this each drop is a 500 for whoever asked, crawlers
     included. Mutations are never retried: a cart change that reached Shopify
     before the socket closed would be applied twice. */
  const retries = /^\s*mutation\b/.test(query) ? 0 : 1;
  const request = () =>
    fetch(`https://${SHOPIFY_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN!,
      },
      body: JSON.stringify({ query, variables }),
      cache,
      /* Webhooks refresh the tags at once, but a stock change does not always
         send one and a webhook aimed at the wrong host sends nothing. The hour
         caps how stale a cached answer can get. */
      next: cache === 'no-store' ? { tags } : { tags, revalidate: 3600 },
    });

  let response: Response;
  for (let attempt = 0; ; attempt++) {
    try {
      response = await request();
      if ((response.status >= 500 || response.status === 429) && attempt < retries) {
        await new Promise((ok) => setTimeout(ok, 300));
        continue;
      }
      break;
    } catch (error) {
      if (attempt >= retries) throw error;
      await new Promise((ok) => setTimeout(ok, 300));
    }
  }

  if (!response.ok) throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
  const json = await response.json();
  if (json.errors) throw new Error(json.errors[0]?.message ?? 'Unknown Shopify API error');
  return json.data;
}
