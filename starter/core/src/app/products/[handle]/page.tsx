import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { NotConnected } from '@/components/NotConnected';
import { VariantPicker } from '@/components/VariantPicker';
import { isShopifyConfigured } from '@/lib/env';
import { breadcrumbJsonLd, productJsonLd } from '@/lib/jsonld';
import { absoluteUrl, shareMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { getProduct } from '@/lib/shopify';

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).handle);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description.slice(0, 160) || undefined,
    alternates: { canonical: `/products/${p.handle}` },
    ...shareMeta({
      siteName: SITE.name,
      title: p.title,
      description: p.description.slice(0, 160) || undefined,
      path: `/products/${p.handle}`,
      image: p.featuredImage?.url ?? (SITE.shareImage || undefined),
    }),
  };
}

export default async function ProductPage({ params }: Props) {
  if (!isShopifyConfigured()) return <NotConnected />;
  const p = await getProduct((await params).handle);
  if (!p) notFound();
  const url = absoluteUrl(`/products/${p.handle}`);

  return (
    <main className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2">
      <JsonLd data={productJsonLd(p, url)} />
      <JsonLd data={breadcrumbJsonLd([{ name: SITE.name, url: absoluteUrl('/') }, { name: p.title, url }])} />
      <div className="space-y-4">
        {(p.images.length ? p.images : p.featuredImage ? [p.featuredImage] : []).map((img, i) => (
          <div key={img.url} className="relative aspect-square bg-neutral-100">
            <Image src={img.url} alt={img.altText ?? p.title} fill priority={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        ))}
      </div>
      <div>
        <h1 className="text-3xl font-semibold">{p.title}</h1>
        {p.vendor && <p className="mt-1 text-sm text-neutral-600">{p.vendor}</p>}
        <div className="mt-6"><VariantPicker product={p} /></div>
        {p.description && <p className="mt-8 whitespace-pre-line text-neutral-700">{p.description}</p>}
      </div>
    </main>
  );
}
