import type { MetadataRoute } from 'next';
import { getCollections, getProductHandles } from '@/lib/shopify';
import { getPageSlugs, getPosts } from '@/lib/sanity/content';
import { absoluteUrl, isIndexable } from '@/lib/seo';

export const revalidate = 3600;

/* Core sitemap plus pages and posts from Sanity. A sitemap must never list a noindexed URL, and empty
   collection pages are noindex. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable()) return [];
  const [collections, products, pages, posts] = await Promise.all([getCollections(), getProductHandles(), getPageSlugs(), getPosts()]);
  return [
    { url: absoluteUrl('/') },
    { url: absoluteUrl('/blog') },
    ...collections.filter((c) => c.hasProducts).map((c) => ({ url: absoluteUrl(`/collections/${c.handle}`) })),
    ...products.map((h) => ({ url: absoluteUrl(`/products/${h}`) })),
    ...pages.map((p) => ({ url: absoluteUrl(`/pages/${p.slug}`) })),
    ...posts.map((p) => ({ url: absoluteUrl(`/blog/${p.slug}`) })),
  ];
}
