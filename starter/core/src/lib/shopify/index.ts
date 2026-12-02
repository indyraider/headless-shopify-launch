import { shopifyFetch } from './client';
import { isShopifyConfigured } from '../env';
import {
  CART_CREATE, CART_LINES_ADD, CART_LINES_REMOVE, CART_LINES_UPDATE, CART_QUERY,
  COLLECTIONS_QUERY, COLLECTION_CURSORS_QUERY, COLLECTION_PAGE_QUERY,
  PRODUCT_BY_HANDLE_QUERY, PRODUCT_HANDLES_QUERY,
} from './queries';
import { TAG_COLLECTIONS, TAG_PRODUCTS, collectionTag, productTag } from './tags';
import type { Cart, CollectionListItem, CollectionPage, Image, Product, ProductCard } from './types';

export const PAGE_SIZE = 24;
const MAX_FIRST = 250; // Storefront API ceiling per request

type Edges<T> = { edges: { node: T }[] };
const nodes = <T,>(c: Edges<T> | undefined | null): T[] => c?.edges.map((e) => e.node) ?? [];

export async function getCollections(first = 50): Promise<CollectionListItem[]> {
  if (!isShopifyConfigured()) return [];
  const data = await shopifyFetch<{ collections: Edges<Omit<CollectionListItem, 'hasProducts'> & { products: Edges<{ id: string }> }> }>({
    query: COLLECTIONS_QUERY,
    variables: { first },
    tags: [TAG_COLLECTIONS],
  });
  return nodes(data.collections).map(({ products, ...c }) => ({ ...c, hasProducts: products.edges.length > 0 }));
}

export async function getProductHandles(first = MAX_FIRST): Promise<string[]> {
  if (!isShopifyConfigured()) return [];
  const data = await shopifyFetch<{ products: Edges<{ handle: string }> }>({
    query: PRODUCT_HANDLES_QUERY,
    variables: { first },
    tags: [TAG_PRODUCTS],
  });
  return nodes(data.products).map((p) => p.handle);
}

/* Page n (1-based) of a collection, PAGE_SIZE products each. Page numbers are
   real URLs, so Google can reach every product through plain links. Shopify
   paginates forward only, so for n > 1 the cursor of the last product on the
   previous page is found by walking cursor-only requests. Returns null when the
   collection does not exist. A page past the end returns an empty product list. */
export async function getCollectionPage(handle: string, page: number): Promise<CollectionPage | null> {
  if (!isShopifyConfigured()) return null;
  const tags = [TAG_COLLECTIONS, collectionTag(handle)];

  let after: string | null = null;
  let skip = (page - 1) * PAGE_SIZE;
  while (skip > 0) {
    const take = Math.min(skip, MAX_FIRST);
    const data: { collection: { products: { pageInfo: { endCursor: string | null }; edges: { cursor: string }[] } } | null } =
      await shopifyFetch({ query: COLLECTION_CURSORS_QUERY, variables: { handle, first: take, after }, tags });
    const products = data.collection?.products;
    if (!products) return null;
    if (products.edges.length < take) return emptyPage(handle, tags); // walked off the end
    after = products.pageInfo.endCursor;
    skip -= take;
  }

  const data = await shopifyFetch<{
    collection: (Omit<CollectionPage, 'products' | 'hasNextPage'> & {
      products: Edges<ProductCard> & { pageInfo: { hasNextPage: boolean } };
    }) | null;
  }>({ query: COLLECTION_PAGE_QUERY, variables: { handle, first: PAGE_SIZE, after }, tags });
  const c = data.collection;
  if (!c) return null;
  return { id: c.id, handle: c.handle, title: c.title, description: c.description, products: nodes(c.products), hasNextPage: c.products.pageInfo.hasNextPage };
}

async function emptyPage(handle: string, tags: string[]): Promise<CollectionPage | null> {
  const first = await shopifyFetch<{ collection: { id: string; handle: string; title: string; description: string } | null }>({
    query: COLLECTION_PAGE_QUERY, variables: { handle, first: 1 }, tags,
  });
  return first.collection ? { ...first.collection, products: [], hasNextPage: false } : null;
}

export async function getProduct(handle: string): Promise<Product | null> {
  if (!isShopifyConfigured()) return null;
  const data = await shopifyFetch<{
    product: (Omit<Product, 'images' | 'variants'> & { images: Edges<Image>; variants: Edges<Product['variants'][number]> }) | null;
  }>({ query: PRODUCT_BY_HANDLE_QUERY, variables: { handle }, tags: [TAG_PRODUCTS, productTag(handle)] });
  const p = data.product;
  if (!p) return null;
  return { ...p, images: nodes(p.images), variants: nodes(p.variants) };
}

/* ---- Cart (never cached) ---- */

/* eslint-disable @typescript-eslint/no-explicit-any */
function toCart(raw: any): Cart | null {
  if (!raw) return null;
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    total: raw.cost.totalAmount,
    lines: nodes<any>(raw.lines).map((l) => ({
      id: l.id,
      quantity: l.quantity,
      title: l.merchandise.product.title,
      productHandle: l.merchandise.product.handle,
      variantTitle: l.merchandise.title === 'Default Title' ? '' : l.merchandise.title,
      image: l.merchandise.image ?? l.merchandise.product.featuredImage ?? null,
      price: l.merchandise.price,
    })),
  };
}

async function cartMutation(query: string, variables: Record<string, unknown>, field: string): Promise<Cart> {
  const data = await shopifyFetch<Record<string, { cart: unknown; userErrors: { message: string }[] }>>({
    query, variables, cache: 'no-store',
  });
  const result = data[field];
  if (result.userErrors?.length) throw new Error(result.userErrors.map((e) => e.message).join('; '));
  const cart = toCart(result.cart);
  if (!cart) throw new Error('Shopify returned no cart');
  return cart;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/* Returns null when the cart is gone (Shopify expires carts), so callers start a new one. */
export async function getCart(cartId: string): Promise<Cart | null> {
  if (!isShopifyConfigured()) return null;
  const data = await shopifyFetch<{ cart: unknown }>({ query: CART_QUERY, variables: { cartId }, cache: 'no-store' });
  return toCart(data.cart);
}

export const createCart = (variantId: string, quantity = 1) =>
  cartMutation(CART_CREATE, { lines: [{ merchandiseId: variantId, quantity }] }, 'cartCreate');
export const addToCart = (cartId: string, variantId: string, quantity = 1) =>
  cartMutation(CART_LINES_ADD, { cartId, lines: [{ merchandiseId: variantId, quantity }] }, 'cartLinesAdd');
export const updateCartLine = (cartId: string, lineId: string, quantity: number) =>
  cartMutation(CART_LINES_UPDATE, { cartId, lines: [{ id: lineId, quantity }] }, 'cartLinesUpdate');
export const removeCartLine = (cartId: string, lineId: string) =>
  cartMutation(CART_LINES_REMOVE, { cartId, lineIds: [lineId] }, 'cartLinesRemove');
