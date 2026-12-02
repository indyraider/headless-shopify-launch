import Image from 'next/image';
import Link from 'next/link';
import { formatMoney } from '@/lib/format';
import type { ProductCard } from '@/lib/shopify/types';

export function ProductGrid({ products }: { products: ProductCard[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <Link href={`/products/${p.handle}`} className="block">
            <div className="relative aspect-square bg-neutral-100">
              {p.featuredImage && (
                <Image src={p.featuredImage.url} alt={p.featuredImage.altText ?? p.title} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
              )}
            </div>
            <p className="mt-2 text-sm">{p.title}</p>
            <p className="text-sm text-neutral-600">{formatMoney(p.priceRange.minVariantPrice)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
