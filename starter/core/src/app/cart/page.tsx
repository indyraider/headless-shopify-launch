import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';
import { NotConnected } from '@/components/NotConnected';
import { SHOPIFY_DOMAIN, isShopifyConfigured } from '@/lib/env';
import { siteUrl } from '@/lib/seo';
import { checkoutUrlFor } from '@/lib/shopify/checkout';
import { formatMoney } from '@/lib/format';
import { getCart } from '@/lib/shopify';
import { updateLineAction } from './actions';

export const metadata: Metadata = { title: 'Cart', robots: { index: false } };
export const dynamic = 'force-dynamic';

function QtyForm({ lineId, quantity, label, text }: { lineId: string; quantity: number; label: string; text: string }) {
  return (
    <form action={updateLineAction}>
      <input type="hidden" name="lineId" value={lineId} />
      <input type="hidden" name="quantity" value={quantity} />
      <button type="submit" aria-label={label} className="h-8 w-8 border border-neutral-300">{text}</button>
    </form>
  );
}

export default async function CartPage() {
  if (!isShopifyConfigured()) return <NotConnected />;
  const id = (await cookies()).get('cart_id')?.value;
  const cart = id ? await getCart(id).catch(() => null) : null;

  if (!cart || cart.lines.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <Link href="/" className="mt-4 inline-block underline">Keep shopping</Link>
      </main>
    );
  }

  const site = new URL(siteUrl()).hostname.replace(/^www\./, '');
  const checkoutHref = checkoutUrlFor(cart.checkoutUrl, { liveHosts: [site, `www.${site}`], shopifyHost: SHOPIFY_DOMAIN }) ?? cart.checkoutUrl;

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Cart</h1>
      <ul className="mt-6 divide-y divide-neutral-200">
        {cart.lines.map((l) => (
          <li key={l.id} className="flex gap-4 py-4">
            <div className="relative h-20 w-20 shrink-0 bg-neutral-100">
              {l.image && <Image src={l.image.url} alt={l.image.altText ?? l.title} fill sizes="80px" className="object-cover" />}
            </div>
            <div className="flex-1">
              <Link href={`/products/${l.productHandle}`}>{l.title}</Link>
              {l.variantTitle && <p className="text-sm text-neutral-600">{l.variantTitle}</p>}
              <p className="text-sm">{formatMoney(l.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <QtyForm lineId={l.id} quantity={l.quantity - 1} label="Decrease quantity" text="-" />
              <span className="w-6 text-center">{l.quantity}</span>
              <QtyForm lineId={l.id} quantity={l.quantity + 1} label="Increase quantity" text="+" />
              <form action={updateLineAction}>
                <input type="hidden" name="lineId" value={l.id} />
                <input type="hidden" name="quantity" value={0} />
                <button type="submit" className="ml-2 text-sm underline">Remove</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex justify-between text-lg"><span>Subtotal</span><span>{formatMoney(cart.total)}</span></p>
      <a href={checkoutHref} className="mt-6 block bg-black px-4 py-3 text-center text-white">Checkout</a>
    </main>
  );
}
