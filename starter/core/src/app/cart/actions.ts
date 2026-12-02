'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { addToCart, createCart, getCart, removeCartLine, updateCartLine } from '@/lib/shopify';

const CART_COOKIE = 'cart_id';
const COOKIE_OPTS = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 14 } as const;

export async function addToCartAction(formData: FormData) {
  const variantId = String(formData.get('variantId') ?? '');
  if (!variantId.startsWith('gid://shopify/ProductVariant/')) return;
  const jar = await cookies();
  const id = jar.get(CART_COOKIE)?.value;
  /* Shopify expires carts; a stale cookie falls through to a new cart. */
  const existing = id ? await getCart(id).catch(() => null) : null;
  const cart = existing ? await addToCart(existing.id, variantId) : await createCart(variantId);
  jar.set(CART_COOKIE, cart.id, COOKIE_OPTS);
  redirect('/cart');
}

export async function updateLineAction(formData: FormData) {
  const id = (await cookies()).get(CART_COOKIE)?.value;
  const lineId = String(formData.get('lineId') ?? '');
  const quantity = Number(formData.get('quantity'));
  if (!id || !lineId || !Number.isInteger(quantity) || quantity < 0) return;
  if (quantity === 0) await removeCartLine(id, lineId);
  else await updateCartLine(id, lineId, quantity);
  redirect('/cart');
}
