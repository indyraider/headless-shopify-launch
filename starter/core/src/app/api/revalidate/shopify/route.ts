import { NextResponse, type NextRequest } from 'next/server';
import { revalidateTag } from 'next/cache';
import { SUPPORTED_TOPICS, inventoryItemId, tagsForTopic, verifyShopifyHmac, type WebhookPayload } from '@/lib/shopify/webhook';
import { adminFetch, isAdminConfigured } from '@/lib/shopify/admin';
import { collectionTag, productTag } from '@/lib/shopify/tags';

/* Shopify tells us when a product or collection changes. Without this the site
   serves stale Shopify data until the next deploy, because shopifyFetch caches.

   Setup, once: create one webhook per topic in SUPPORTED_TOPICS (at least
   products/* and collections/*), format JSON, URL https://<site>/api/revalidate/shopify.
   Webhooks made in Shopify admin > Settings > Notifications are signed with the
   key shown there; webhooks made through the app's API are signed with the
   app's client secret. Put the matching one in SHOPIFY_WEBHOOK_SECRET. The proxy exempts this path from the preview
   password; the HMAC check below is what protects it. */

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;

  /* Fail closed. An unset secret must not mean "anyone may drop any cache tag". */
  if (!secret) {
    console.error('[revalidate/shopify] SHOPIFY_WEBHOOK_SECRET is not set; refusing.');
    return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  }

  /* Raw text, not request.json(): the signature covers the exact bytes. */
  const raw = await request.text();
  if (!verifyShopifyHmac(raw, request.headers.get('x-shopify-hmac-sha256'), secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  /* After the signature check, so an unsigned caller cannot probe the shop name. */
  const expectedShop = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const shop = request.headers.get('x-shopify-shop-domain');
  if (expectedShop && shop && shop !== expectedShop) {
    return NextResponse.json({ error: 'Wrong shop' }, { status: 401 });
  }

  const topic = request.headers.get('x-shopify-topic') ?? '';
  let payload: WebhookPayload = {};
  try {
    payload = JSON.parse(raw);
  } catch {
    /* A signed body that is not JSON is odd but harmless: the topic still drops its list tags. */
  }

  const tags = tagsForTopic(topic, payload);

  /* A stock change names only an inventory item, so ask Shopify which product
     and collections it belongs to. Needs Admin API access (see .env.example); without it the
     hourly cache expiry still catches the change. */
  const itemId = inventoryItemId(topic, payload);
  if (itemId && isAdminConfigured()) {
    try {
      tags.push(...(await stockTags(itemId)));
    } catch (error) {
      console.error('[revalidate/shopify] stock lookup failed for', itemId, error);
    }
  }

  if (tags.length === 0) {
    /* 200, not 4xx: Shopify disables webhooks that keep failing. */
    return NextResponse.json({ ignored: true, topic, supported: SUPPORTED_TOPICS });
  }

  /* 'max' expires every entry carrying the tag whatever its age. */
  for (const tag of tags) revalidateTag(tag, 'max');
  return NextResponse.json({ revalidated: tags, topic });
}

async function stockTags(inventoryItem: string): Promise<string[]> {
  // ponytail: first 100 collections per product.
  const data = await adminFetch(
    `query($id: ID!) {
      inventoryItem(id: $id) { variant { product { handle collections(first: 100) { nodes { handle } } } } }
    }`,
    { id: inventoryItem },
  );
  const product = data.inventoryItem?.variant?.product;
  if (!product) return [];
  return [productTag(product.handle), ...product.collections.nodes.map((c: { handle: string }) => collectionTag(c.handle))];
}

/* Browser sanity check: a wrong URL looks different from a working one. */
export function GET() {
  return NextResponse.json({ ok: true, supported: SUPPORTED_TOPICS });
}
