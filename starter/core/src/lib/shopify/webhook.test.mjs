import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifyShopifyHmac, tagsForTopic, inventoryItemId } from './webhook.ts';

const SECRET = 'test_secret';
const sign = (body, secret = SECRET) => createHmac('sha256', secret).update(body, 'utf8').digest('base64');
const body = JSON.stringify({ handle: 'blue-shirt' });

test('valid signature is accepted', () => {
  assert.equal(verifyShopifyHmac(body, sign(body), SECRET), true);
});

test('invalid signatures are rejected without throwing', () => {
  assert.equal(verifyShopifyHmac(body, sign(body, 'other'), SECRET), false);
  assert.equal(verifyShopifyHmac(body + ' ', sign(body), SECRET), false, 'tampered body');
  assert.equal(verifyShopifyHmac(body, 'AAAA', SECRET), false, 'wrong length');
  assert.doesNotThrow(() => verifyShopifyHmac(body, 'not!valid!base64!!', SECRET));
});

test('missing header or secret never verifies', () => {
  assert.equal(verifyShopifyHmac(body, null, SECRET), false);
  assert.equal(verifyShopifyHmac(body, '', SECRET), false);
  assert.equal(verifyShopifyHmac(body, sign(body), ''), false);
});

test('product topics clear the product AND the collection lists', () => {
  const tags = tagsForTopic('products/update', { handle: 'blue-shirt' });
  assert.ok(tags.includes('product:blue-shirt'));
  assert.ok(tags.includes('collections'));
  assert.ok(tags.includes('products'));
});

test('collection, listing and unknown topics', () => {
  assert.deepEqual(tagsForTopic('collections/update', { handle: 'sale' }), ['collections', 'collection:sale']);
  assert.deepEqual(tagsForTopic('collection_listings/add', {}), ['products', 'collections']);
  assert.deepEqual(tagsForTopic('orders/create', { handle: 'x' }), []);
  assert.deepEqual(tagsForTopic('products/update', { handle: 123 }), ['products', 'collections'], 'non-string handle ignored');
});

test('inventory item id is read from the string id', () => {
  const id = 'gid://shopify/InventoryLevel/1?inventory_item_id=99999999999999999999';
  assert.equal(inventoryItemId('inventory_levels/update', { admin_graphql_api_id: id }), 'gid://shopify/InventoryItem/99999999999999999999');
  assert.equal(inventoryItemId('products/update', { admin_graphql_api_id: id }), null);
});
