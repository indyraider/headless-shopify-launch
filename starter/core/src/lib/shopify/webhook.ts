/* Shopify webhook verification and cache-tag mapping. Kept out of the route so
   it can be tested under bare `node --test` without next/server. */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { TAG_COLLECTIONS, TAG_PRODUCTS, collectionTag, productTag } from './tags.ts';

/* Shopify signs the RAW body with the webhook secret and sends the base64
   digest in X-Shopify-Hmac-Sha256. Re-serialising parsed JSON changes key order
   and whitespace, so the signature would never match. */
export function verifyShopifyHmac(rawBody: string, hmacHeader: string | null, secret: string): boolean {
  if (!hmacHeader || !secret) return false;
  const digest = createHmac('sha256', secret).update(rawBody, 'utf8').digest();
  let provided: Buffer;
  try {
    provided = Buffer.from(hmacHeader, 'base64');
  } catch {
    return false;
  }
  /* timingSafeEqual throws on length mismatch, and a wrong-length signature is
     the common shape of a forgery. */
  if (provided.length !== digest.length) return false;
  return timingSafeEqual(provided, digest);
}

export interface WebhookPayload {
  handle?: unknown;
  published_at?: unknown;
  admin_graphql_api_id?: unknown;
}

/* The inventory item an inventory_levels/update is about, as an Admin id. Read
   from the string id rather than the numeric field, which JSON.parse rounds once
   ids pass 2^53. */
export function inventoryItemId(topic: string, payload: WebhookPayload): string | null {
  if (topic !== 'inventory_levels/update' || typeof payload.admin_graphql_api_id !== 'string') return null;
  const item = payload.admin_graphql_api_id.match(/[?&]inventory_item_id=(\d+)/)?.[1];
  return item ? `gid://shopify/InventoryItem/${item}` : null;
}

/* Tags a topic invalidates. Lesson learned the hard way: a product webhook that
   only cleared the product's own tag left every collection list showing the old
   price or a missing product, so product topics always clear the collection
   lists too. */
export function tagsForTopic(topic: string, payload: WebhookPayload): string[] {
  const handle = typeof payload.handle === 'string' && payload.handle ? payload.handle : null;

  if (topic.startsWith('products/')) {
    return [TAG_PRODUCTS, TAG_COLLECTIONS, ...(handle ? [productTag(handle)] : [])];
  }
  if (topic.startsWith('collections/')) {
    return [TAG_COLLECTIONS, ...(handle ? [collectionTag(handle)] : [])];
  }
  /* A product moving in or out of a collection changes both listings and the
     payload names neither, so both lists go. */
  if (topic.startsWith('collection_listings/') || topic.startsWith('product_listings/')) {
    return [TAG_PRODUCTS, TAG_COLLECTIONS];
  }
  return [];
}

export const SUPPORTED_TOPICS = [
  'products/create',
  'products/update',
  'products/delete',
  'collections/create',
  'collections/update',
  'collections/delete',
  'collection_listings/add',
  'collection_listings/remove',
  'collection_listings/update',
  'product_listings/add',
  'product_listings/remove',
  'product_listings/update',
  'inventory_levels/update', // tags come from an Admin lookup in the route
];
