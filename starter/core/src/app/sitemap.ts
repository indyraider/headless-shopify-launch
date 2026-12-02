import type { MetadataRoute } from 'next';
import { getCollections, getProductHandles } from '@/lib/shopify';
import { absoluteUrl, isIndexable } from '@/lib/seo';

export const revalidate = 3600;

/* A sitemap must never list a noindexed URL, and empty collection pages are noindex.
   ponytail: first 250 products and 50 collections. Past that, page through
   products with a cursor, as getCollectionPage does. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable()) return [];
  const [collections, products] = await Promise.all([getCollections(), getProductHandles()]);
  return [
    { url: absoluteUrl('/') },
    ...collections.filter((c) => c.hasProducts).map((c) => ({ url: absoluteUrl(`/collections/${c.handle}`) })),
    ...products.map((h) => ({ url: absoluteUrl(`/products/${h}`) })),
  ];
}
