'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Hit = { id: string; title: string; handle: string; image?: string; price: number; currency: string; availableForSale: boolean };

export default function SearchPage() {
  const [q, setQ] = useState('');
  const [result, setResult] = useState<{ term: string; hits: Hit[] } | null>(null);
  const term = q.trim();
  /* Results for an older term are ignored, so typing never shows a stale list. */
  const hits = result && result.term === term ? result.hits : null;

  useEffect(() => {
    if (!term) return;
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`)
        .then((r) => r.json())
        .then((d) => setResult({ term, hits: d.hits ?? [] }))
        .catch(() => setResult({ term, hits: [] }));
    }, 250);
    return () => clearTimeout(timer);
  }, [term]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold">Search</h1>
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search products"
        aria-label="Search products"
        className="mt-6 w-full border border-neutral-300 px-3 py-2"
      />
      {hits && hits.length === 0 && <p className="mt-6 text-neutral-600">No results for &ldquo;{term}&rdquo;.</p>}
      {hits && hits.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
          {hits.map((h) => (
            <li key={h.id}>
              <Link href={`/products/${h.handle}`}>
                <div className="relative aspect-square bg-neutral-100">
                  {h.image && <Image src={h.image} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />}
                </div>
                <p className="mt-2 text-sm">{h.title}</p>
                <p className="text-sm text-neutral-600">
                  {Number(h.price).toLocaleString('en-US', { style: 'currency', currency: h.currency })}
                  {!h.availableForSale && ' · Sold out'}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
