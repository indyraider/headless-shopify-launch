import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArticles } from '@/lib/shopify/content';

export const revalidate = 3600;
type Props = { params: Promise<{ blog: string }> };

export async function generateMetadata({ params }: Props) {
  const blog = await getArticles((await params).blog);
  return blog ? { title: blog.title } : {};
}

export default async function BlogIndex({ params }: Props) {
  const handle = (await params).blog;
  const blog = await getArticles(handle);
  if (!blog) notFound();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">{blog.title}</h1>
      {blog.articles.length === 0 ? (
        <p className="mt-6 text-neutral-600">No posts yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
          {blog.articles.map((a) => (
            <li key={a.id} className="py-4">
              <Link href={`/blogs/${handle}/${a.handle}`} className="text-lg underline">{a.title}</Link>
              {a.excerpt && <p className="mt-1 text-sm text-neutral-600">{a.excerpt}</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
