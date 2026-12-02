import Link from 'next/link';
import { NotConnected } from '@/components/NotConnected';
import { ProductGrid } from '@/components/ProductGrid';
import { isShopifyConfigured } from '@/lib/env';
import { getCollectionPage, getCollections } from '@/lib/shopify';
import { SITE } from '@/lib/site';

/* An hour, so a build made before the keys were added does not keep the
   "not connected" screen. Webhooks refresh the data tags sooner. */
export const revalidate = 3600;

export default async function Home() {
  if (!isShopifyConfigured()) return <NotConnected />;

  const collections = (await getCollections()).filter((c) => c.hasProducts);
  const featured = SITE.featuredCollection || collections[0]?.handle;
  const page = featured ? await getCollectionPage(featured, 1) : null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold">{SITE.name}</h1>
      {page && page.products.length > 0 ? (
        <section className="mt-8">
          <h2 className="mb-4 text-xl">{page.title}</h2>
          <ProductGrid products={page.products} />
          <Link href={`/collections/${page.handle}`} className="mt-6 inline-block underline">See the whole collection</Link>
        </section>
      ) : (
        <p className="mt-6 text-neutral-600">No products to show yet. Publish products to the Headless channel in Shopify.</p>
      )}
      {collections.length > 0 && (
        <ul className="mt-12 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {collections.map((c) => (
            <li key={c.id}><Link href={`/collections/${c.handle}`} className="underline">{c.title}</Link></li>
          ))}
        </ul>
      )}
    </main>
  );
}
