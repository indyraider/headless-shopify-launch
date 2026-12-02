import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Back soon', robots: { index: false } };

export default function Holding() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">{SITE.name}</h1>
      <p className="mt-3 text-neutral-600">We are making a few changes and will be back shortly.</p>
    </main>
  );
}
