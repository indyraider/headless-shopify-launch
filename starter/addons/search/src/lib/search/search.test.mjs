import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanQuery, docId, toDoc } from './transform.ts';

test('cleanQuery refuses empty and match-everything queries', () => {
  for (const bad of [null, '', '   ', '*', ' * * ']) assert.equal(cleanQuery(bad), null, String(bad));
  assert.equal(cleanQuery('  rod '), 'rod');
  assert.equal(cleanQuery('x'.repeat(300)).length, 100);
});

test('toDoc uses the numeric id and a numeric price', () => {
  assert.equal(docId('gid://shopify/Product/123'), '123');
  assert.equal(docId(456), '456');
  const doc = toDoc({
    id: 'gid://shopify/Product/9', handle: 'h', title: 'T', description: '', vendor: 'V', productType: 'P', tags: ['a'],
    availableForSale: true, featuredImage: null, priceRange: { minVariantPrice: { amount: '12.50', currencyCode: 'USD' } },
  });
  assert.equal(doc.id, '9');
  assert.equal(doc.price, 12.5);
  assert.equal(doc.image, undefined);
});
