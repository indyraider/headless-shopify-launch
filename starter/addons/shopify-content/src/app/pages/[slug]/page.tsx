import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPage } from '@/lib/shopify/content';
import { shareMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};
  const title = page.seo?.title || page.title;
  const description = page.seo?.description || undefined;
  return { title, description, ...shareMeta({ siteName: SITE.name, title, description, path: `/pages/${slug}`, image: SITE.shareImage || undefined }) };
}

export default async function Page({ params }: Props) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  /* body is HTML written by the store's own staff in Shopify admin, so it is trusted. */
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">{page.title}</h1>
      <div className="mt-4 [&_a]:underline [&_p]:my-4" dangerouslySetInnerHTML={{ __html: page.body }} />
    </main>
  );
}
