import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PortableText } from '@/components/PortableText';
import { getPost } from '@/lib/sanity/content';
import { shareMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  /* Posts carry no picture in this add-on, so the site's default share picture stands in. */
  return {
    title: post.title,
    description: post.description,
    ...shareMeta({ siteName: SITE.name, title: post.title, description: post.description, path: `/blog/${post.slug}`, image: SITE.shareImage || undefined, type: 'article' }),
  };
}

export default async function Post({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">{post.title}</h1>
      {post.publishedAt && <p className="mt-1 text-sm text-neutral-600">{new Date(post.publishedAt).toLocaleDateString('en-US')}</p>}
      <PortableText value={post.body} />
    </main>
  );
}
