import type { MetadataRoute } from 'next';
import { getCollections, getProductHandles } from '@/lib/shopify';
import { BLOG_HANDLES, getArticles, getPages } from '@/lib/shopify/content';
import { absoluteUrl, isIndexable } from '@/lib/seo';

export const revalidate = 3600;

/* Core sitemap plus Shopify pages and blog articles. A sitemap must never list a noindexed URL, and empty
   collection pages are noindex. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable()) return [];
  const [collections, products, pages, blogs] = await Promise.all([
    getCollections(), getProductHandles(), getPages(), Promise.all(BLOG_HANDLES.map(async (h) => ({ h, blog: await getArticles(h) }))),
  ]);
  return [
    { url: absoluteUrl('/') },
    ...collections.filter((c) => c.hasProducts).map((c) => ({ url: absoluteUrl(`/collections/${c.handle}`) })),
    ...products.map((h) => ({ url: absoluteUrl(`/products/${h}`) })),
    ...pages.map((p) => ({ url: absoluteUrl(`/pages/${p.handle}`) })),
    ...blogs.flatMap(({ h, blog }) => blog ? [{ url: absoluteUrl(`/blogs/${h}`) }, ...blog.articles.map((a) => ({ url: absoluteUrl(`/blogs/${h}/${a.handle}`) }))] : []),
  ];
}
