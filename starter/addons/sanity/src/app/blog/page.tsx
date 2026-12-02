import Link from 'next/link';
import { getPosts } from '@/lib/sanity/content';

export const revalidate = 3600;
export const metadata = { title: 'Blog' };

export default async function Blog() {
  const posts = await getPosts();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold">Blog</h1>
      {posts.length === 0 ? (
        <p className="mt-6 text-neutral-600">No posts yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
          {posts.map((p) => (
            <li key={p._id} className="py-4">
              <Link href={`/blog/${p.slug}`} className="text-lg underline">{p.title}</Link>
              {p.description && <p className="mt-1 text-sm text-neutral-600">{p.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
