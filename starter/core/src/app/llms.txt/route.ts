import { isIndexable, absoluteUrl, llmsTxtFor } from '@/lib/seo';
import { getCollections } from '@/lib/shopify';
import { SITE } from '@/lib/site';

export const revalidate = 86_400;

/* A plain-language map of the site for assistants that robots.txt already lets
   in. Not a permission gate. 404 while the site is not indexable, so an
   unfinished site is not advertised. Built from the store's collections;
   add hand-written lines only for things that are true. */
export async function GET() {
  if (!isIndexable()) return new Response('Not found', { status: 404 });
  const collections = (await getCollections()).filter((c) => c.hasProducts);
  const body = llmsTxtFor(SITE.name, SITE.description, [
    { title: 'Home', url: absoluteUrl('/') },
    ...collections.map((c) => ({ title: c.title, url: absoluteUrl(`/collections/${c.handle}`) })),
    { title: 'Sitemap', url: absoluteUrl('/sitemap.xml') },
  ]);
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
