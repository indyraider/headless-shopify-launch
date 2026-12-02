import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PortableText } from '@/components/PortableText';
import { getPage } from '@/lib/sanity/content';
import { shareMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};
  return { title: page.title, description: page.description, ...shareMeta({ siteName: SITE.name, title: page.title, description: page.description, path: `/pages/${slug}`, image: SITE.shareImage || undefined }) };
}

export default async function Page({ params }: Props) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">{page.title}</h1>
      <PortableText value={page.body} />
    </main>
  );
}
