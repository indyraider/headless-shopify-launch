/* Turns a Storefront API product into a search document. Pure, and written with erasable TypeScript only, so
   scripts/search-index.mjs can import it directly on Node 22.18 or newer. */

export interface StorefrontProduct {
  id: string; handle: string; title: string; description: string; vendor: string; productType: string; tags: string[];
  availableForSale: boolean;
  featuredImage: { url: string } | null;
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
}

/* The document id is the numeric Shopify id, so a products/delete webhook (which carries only that number) can remove it. */
export const docId = (gidOrNumber: string | number) => String(gidOrNumber).split('/').pop() as string;

export function toDoc(p: StorefrontProduct) {
  return {
    id: docId(p.id),
    title: p.title,
    handle: p.handle,
    description: p.description,
    vendor: p.vendor,
    productType: p.productType,
    tags: p.tags,
    image: p.featuredImage?.url,
    price: Number(p.priceRange.minVariantPrice.amount),
    currency: p.priceRange.minVariantPrice.currencyCode,
    availableForSale: p.availableForSale,
  };
}

export const PRODUCT_FIELDS = `id handle title description vendor productType tags availableForSale
  featuredImage { url }
  priceRange { minVariantPrice { amount currencyCode } }`;

/* Never let a query reach Typesense as "*" or empty: Typesense treats "*" as "match everything". */
export function cleanQuery(raw: string | null): string | null {
  const q = (raw ?? '').trim().slice(0, 100);
  return q && q.replace(/[*\s]/g, '') ? q : null;
}
