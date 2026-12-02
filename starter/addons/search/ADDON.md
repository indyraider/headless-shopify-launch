# Add-on: search (Typesense)

Product search with typo tolerance: a Typesense Cloud index, a search page, a server route, a script that builds the index, and a webhook that keeps it current. No npm packages (plain `fetch`). Node 22.18 or newer.

## Env vars

| Name | Where to find it |
|------|------------------|
| `TYPESENSE_HOST` | cloud.typesense.org > your cluster > Nodes: the hostname only, like `xyz.a1.typesense.net`. |
| `TYPESENSE_ADMIN_KEY` | Same page > Generate API keys > the admin key. Secret. Used by the index script and the sync webhook only. |
| `TYPESENSE_SEARCH_KEY` | Same page, the search-only key. Secret here: it is used on the server, the browser never sees it. |

A cluster costs money: tell the person the plan and monthly price and wait for a yes before creating it.

## Shopify scopes

None extra. The webhook uses `SHOPIFY_WEBHOOK_SECRET` (core env) to check the signature.

## Files it adds

`src/lib/search/typesense.ts`, `transform.ts`, `search.test.mjs`; `src/app/api/search/route.ts`; `src/app/api/search/sync/shopify/route.ts`; `src/app/search/page.tsx`, `layout.tsx` (noindex); `scripts/search-index.mjs`.

## Core files it replaces

None. `/api/search/sync/shopify` is already listed in `src/lib/preview-exempt.ts`; the route verifies the Shopify signature itself.

## Post-copy steps

1. Add `{ label: 'Search', href: '/search' }` to `SITE.nav` in `src/lib/site.ts`.
2. Fill the env vars, then `node scripts/search-index.mjs`. It creates the `products` collection, loads every product on the Headless channel and checks the document count against the Storefront product count.
3. Create webhooks `products/create`, `products/update`, `products/delete` pointing at `https://<site>/api/search/sync/shopify` (through the Admin API with `webhookSubscriptionCreate`, so the signature uses the app's client secret; see the core README).
4. `npm test`.
5. Security headers: the browser talks only to `/api/search` on this site (Typesense is called from the server), so the report-only policy in `next.config.ts` needs no change.

## End-to-end test

1. The script prints equal counts.
2. `/search`: type a real product name with one letter wrong. The product appears.
3. Type a term that matches nothing, such as `zzzqqq`: the page says "No results". Type `*` or spaces only: no results (the route refuses match-everything queries on purpose).
4. Rename a product in Shopify admin. After the webhook, search finds the new name. Unpublish it from the Headless channel: search no longer returns it.
