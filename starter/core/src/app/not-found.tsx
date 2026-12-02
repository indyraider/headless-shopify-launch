import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <Link href="/" className="mt-4 inline-block underline">Back to the shop</Link>
    </main>
  );
}
