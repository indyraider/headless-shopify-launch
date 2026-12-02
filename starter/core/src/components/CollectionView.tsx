import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { NotConnected } from '@/components/NotConnected';
import { ProductGrid } from '@/components/ProductGrid';
import { isShopifyConfigured } from '@/lib/env';
import { breadcrumbJsonLd } from '@/lib/jsonld';
import { absoluteUrl, shareMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { getCollectionPage } from '@/lib/shopify';

const pathFor = (handle: string, page: number) =>
  page <= 1 ? `/collections/${handle}` : `/collections/${handle}/page/${page}`;

/* Shared by the collection route and its numbered page route. Pagination
   is plain links, so every product is reachable without JavaScript and by crawlers. */
export function parsePage(n: string | undefined): number | null {
  if (n === undefined) return 1;
  return /^[1-9]\d{0,3}$/.test(n) ? Number(n) : null;
}

export async function collectionMetadata(handle: string, page: number): Promise<Metadata> {
  const c = await getCollectionPage(handle, page);
  if (!c) return {};
  const title = page > 1 ? `${c.title} - page ${page}` : c.title;
  return {
    title,
    description: c.description || undefined,
    /* The collection query returns no collection picture, so the site's default share picture stands in. */
    ...shareMeta({ siteName: SITE.name, title, description: c.description || undefined, path: pathFor(handle, page), image: SITE.shareImage || undefined }),
    alternates: { canonical: pathFor(handle, page) },
    /* An empty collection is a thin page; keep it out of the index. */
    robots: c.products.length === 0 ? { index: false, follow: true } : undefined,
  };
}

export async function CollectionView({ handle, page }: { handle: string; page: number }) {
  if (!isShopifyConfigured()) return <NotConnected />;
  const c = await getCollectionPage(handle, page);
  if (!c || (page > 1 && c.products.length === 0)) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <JsonLd data={breadcrumbJsonLd([
        { name: SITE.name, url: absoluteUrl('/') },
        { name: c.title, url: absoluteUrl(pathFor(handle, 1)) },
      ])} />
      <h1 className="text-3xl font-semibold">{c.title}</h1>
      {c.description && <p className="mt-3 max-w-2xl text-neutral-600">{c.description}</p>}
      <div className="mt-8">
        {c.products.length > 0 ? <ProductGrid products={c.products} /> : <p className="text-neutral-600">No products in this collection yet.</p>}
      </div>
      <nav aria-label="Pagination" className="mt-10 flex justify-between text-sm">
        {page > 1 ? <Link href={pathFor(handle, page - 1)} rel="prev" className="underline">Previous page</Link> : <span />}
        {c.hasNextPage ? <Link href={pathFor(handle, page + 1)} rel="next" className="underline">Next page</Link> : <span />}
      </nav>
    </main>
  );
}
