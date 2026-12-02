#!/usr/bin/env node
/* Builds the Typesense products index from the Storefront API, then checks the count.
   Usage: node scripts/search-index.mjs [--reset]     (run in the project folder; reads .env.local)
   --reset drops the collection first. Needs Node 22.18 or newer (it imports the app's TypeScript transform directly). */
import { readFileSync } from 'node:fs';
import { COLLECTION, SCHEMA } from '../src/lib/search/typesense.ts';
import { PRODUCT_FIELDS, toDoc } from '../src/lib/search/transform.ts';

if (process.argv.includes('--help')) { console.log('Usage: node scripts/search-index.mjs [--reset]\nRun in the project folder. Reads .env.local. --reset drops the collection first.'); process.exit(0); }

for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
  if (m && !line.trim().startsWith('#') && m[2]) process.env[m[1]] ??= m[2].replace(/^(['"])(.*)\1$/, '$2');
}
const { NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: shop, NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN: sf, TYPESENSE_HOST: host, TYPESENSE_ADMIN_KEY: key } = process.env;
if (!shop || !sf || !host || !key) { console.error('Set NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN, NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN, TYPESENSE_HOST, TYPESENSE_ADMIN_KEY in .env.local'); process.exit(2); }

const ts = (path, init = {}) => fetch(`https://${host}${path}`, { ...init, headers: { 'X-TYPESENSE-API-KEY': key, 'Content-Type': 'application/json', ...init.headers } });

/* Keep in step with SHOPIFY_API_VERSION in src/lib/shopify/client.ts. */
const SHOPIFY_API_VERSION = '2026-10';
const products = [];
for (let after = null; ;) {
  const res = await fetch(`https://${shop}/api/${SHOPIFY_API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': sf },
    body: JSON.stringify({ query: `query($after: String) { products(first: 250, after: $after) { nodes { ${PRODUCT_FIELDS} } pageInfo { hasNextPage endCursor } } }`, variables: { after } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) { console.error('Storefront error', res.status, JSON.stringify(json.errors ?? '').slice(0, 300)); process.exit(1); }
  products.push(...json.data.products.nodes);
  if (!json.data.products.pageInfo.hasNextPage) break;
  after = json.data.products.pageInfo.endCursor;
}

if (process.argv.includes('--reset')) await ts(`/collections/${COLLECTION}`, { method: 'DELETE' });
if ((await ts(`/collections/${COLLECTION}`)).status === 404) {
  const res = await ts('/collections', { method: 'POST', body: JSON.stringify(SCHEMA) });
  if (!res.ok) { console.error('Create collection failed', res.status); process.exit(1); }
}

const body = products.map((p) => JSON.stringify(toDoc(p))).join('\n');
const imp = await ts(`/collections/${COLLECTION}/documents/import?action=upsert`, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' } });
const failed = (await imp.text()).split('\n').filter((l) => l && !JSON.parse(l).success);
if (failed.length) console.error(`${failed.length} documents failed, first: ${failed[0].slice(0, 300)}`);

const indexed = (await (await ts(`/collections/${COLLECTION}`)).json()).num_documents;
console.log(`Storefront products: ${products.length}. Indexed documents: ${indexed}.`);
if (indexed !== products.length) { console.error('Counts differ. Re-run with --reset to remove products that left the catalogue.'); process.exit(1); }
