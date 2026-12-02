import { NextResponse, type NextRequest } from 'next/server';
import { verifyShopifyHmac } from '@/lib/shopify/webhook';
import { shopifyFetch } from '@/lib/shopify/client';
import { COLLECTION, typesense } from '@/lib/search/typesense';
import { PRODUCT_FIELDS, docId, toDoc, type StorefrontProduct } from '@/lib/search/transform';

/* Shopify calls this when a product changes, so the search index follows the catalogue.
   Setup: create webhooks for products/create, products/update and products/delete pointing at
   https://<site>/api/search/sync/shopify (see ADDON.md). The path is exempt from the preview password in
   src/lib/preview-exempt.ts; the signature check below is what protects it. */

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret || !process.env.TYPESENSE_ADMIN_KEY) return NextResponse.json({ error: 'Not configured' }, { status: 503 });

  const raw = await request.text();
  if (!verifyShopifyHmac(raw, request.headers.get('x-shopify-hmac-sha256'), secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const topic = request.headers.get('x-shopify-topic') ?? '';
  let payload: { id?: number | string; handle?: string } = {};
  try { payload = JSON.parse(raw); } catch { /* signed but not JSON: treated as nothing to do */ }
  if (!payload.id || !topic.startsWith('products/')) return NextResponse.json({ ignored: true, topic });

  const id = docId(payload.id);
  try {
    /* Ask the Storefront API, not the payload: a product that is not on the Headless channel comes back null
       and must leave the index, whatever the webhook said. */
    const product = topic === 'products/delete' || !payload.handle ? null : (
      await shopifyFetch<{ product: StorefrontProduct | null }>({
        query: `query($handle: String!) { product(handle: $handle) { ${PRODUCT_FIELDS} } }`,
        variables: { handle: payload.handle }, cache: 'no-store',
      })
    ).product;

    const res = product
      ? await typesense(`/collections/${COLLECTION}/documents?action=upsert`, { method: 'POST', body: JSON.stringify(toDoc(product)) })
      : await typesense(`/collections/${COLLECTION}/documents/${id}`, { method: 'DELETE' });
    /* 404 on delete means it was not indexed: fine. Anything else non-2xx makes Shopify retry. */
    if (!res.ok && !(product === null && res.status === 404)) throw new Error(`Typesense ${res.status}`);
    return NextResponse.json({ ok: true, id, action: product ? 'upsert' : 'delete' });
  } catch (error) {
    console.error('[search/sync]', error);
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
  }
}

export function GET() {
  return NextResponse.json({ ok: true });
}
