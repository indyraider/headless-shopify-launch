import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { shareMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { getArticle } from '@/lib/shopify/content';

export const revalidate = 3600;
type Props = { params: Promise<{ blog: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { blog, slug } = await params;
  const a = await getArticle(blog, slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.excerpt || undefined,
    ...shareMeta({ siteName: SITE.name, title: a.title, description: a.excerpt || undefined, path: `/blogs/${blog}/${slug}`, image: a.image?.url ?? (SITE.shareImage || undefined), type: 'article' }),
  };
}

export default async function Article({ params }: Props) {
  const { blog, slug } = await params;
  const a = await getArticle(blog, slug);
  if (!a) notFound();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">{a.title}</h1>
      <p className="mt-1 text-sm text-neutral-600">{new Date(a.publishedAt).toLocaleDateString('en-US')}</p>
      {a.image && <Image src={a.image.url} alt={a.image.altText ?? ''} width={a.image.width} height={a.image.height} className="mt-6 h-auto w-full" />}
      {/* contentHtml is written by the store's own staff in Shopify admin, so it is trusted. */}
      <div className="mt-6 [&_a]:underline [&_p]:my-4" dangerouslySetInnerHTML={{ __html: a.contentHtml }} />
    </main>
  );
}
