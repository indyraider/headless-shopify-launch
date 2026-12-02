#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { loadEnv, usage } from './lib/env.mjs';
import { adminGraphql, adminToken } from './lib/shopify.mjs';

const HELP = `Usage: node publish-to-headless.mjs <projectDir> [--write]

Opt-in. Finds ACTIVE products that are not published to the Headless sales channel.
Dry run by default: prints the count and the titles. Review the list first: products that exist
only for point of sale must stay unpublished.
With --write it publishes them (needs the write_publications scope) and then counts again to prove it.
Reading needs read_products and read_publications.`;

/* Pure. Picks the Headless channel from the publication list, or says why it cannot. */
export function pickHeadless(publications) {
  const hits = publications.filter((p) => /headless/i.test(p.name));
  if (hits.length === 1) return hits[0];
  throw new Error(hits.length ? `More than one Headless publication: ${hits.map((p) => p.name).join(', ')}` : `No Headless publication. Found: ${publications.map((p) => p.name).join(', ') || 'none'}. Is the Headless channel installed?`);
}

async function unpublished(env, token, publicationId) {
  const missing = [];
  let total = 0;
  let after = null;
  for (;;) {
    const data = await adminGraphql(env, `query($after: String, $pub: ID!) {
      products(first: 250, after: $after, query: "status:active") {
        nodes { id title handle publishedOnPublication(publicationId: $pub) }
        pageInfo { hasNextPage endCursor }
      }
    }`, { after, pub: publicationId }, token);
    for (const p of data.products.nodes) { total++; if (!p.publishedOnPublication) missing.push(p); }
    if (!data.products.pageInfo.hasNextPage) return { total, missing };
    after = data.products.pageInfo.endCursor;
  }
}

async function main() {
  const args = process.argv.slice(2);
  usage(HELP, args);
  const env = loadEnv(args.find((a) => !a.startsWith('--')));
  const token = await adminToken(env);
  const pubs = (await adminGraphql(env, '{ publications(first: 50) { nodes { id name } } }', {}, token)).publications.nodes;
  const headless = pickHeadless(pubs);
  const { total, missing } = await unpublished(env, token, headless.id);
  console.log(`${total} active products; ${missing.length} not published to "${headless.name}".`);
  for (const p of missing.slice(0, 50)) console.log(`  ${p.handle}  (${p.title})`);
  if (missing.length > 50) console.log(`  ...and ${missing.length - 50} more`);
  if (!args.includes('--write')) return console.log('Dry run. Add --write to publish them.');

  for (const p of missing) {
    const r = await adminGraphql(env, `mutation($id: ID!, $input: [PublicationInput!]!) {
      publishablePublish(id: $id, input: $input) { userErrors { message } }
    }`, { id: p.id, input: [{ publicationId: headless.id }] }, token);
    const errs = r.publishablePublish.userErrors;
    if (errs.length) console.log(`  ERROR ${p.handle}: ${errs.map((e) => e.message).join('; ')}`);
  }
  const after = await unpublished(env, token, headless.id);
  console.log(`Read back: ${after.missing.length} active products still not published.`);
  process.exit(after.missing.length ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
