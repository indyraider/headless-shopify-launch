# Headless Shopify starter (core)

Next.js 16 (App Router), React 19, TypeScript, Tailwind 4. Reads products from the Shopify Storefront API with plain `fetch`; checkout is Shopify's hosted checkout. No CMS, search or email: those are add-ons.

## Run

```
cp .env.example .env.local   # fill in the Shopify values
npm install
npm run dev                  # http://localhost:3000
```

With no env set the pages show "Store not connected yet" and `npm run build` still passes.

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. Needs Node 22.18 or newer (the tests import `.ts` files directly).

## Test locally on 127.0.0.1

Open `http://127.0.0.1:<port>`, not `localhost`. Browsers send every `localhost` cookie from your other local projects, Next answers 431 on the cart's server-action POSTs, and Add to cart shows "This page couldn't load".

## Env

Every variable is listed with where to find it in `.env.example`. Admin access (optional) comes from a Dev Dashboard app: set `SHOPIFY_ADMIN_CLIENT_ID` and `SHOPIFY_ADMIN_CLIENT_SECRET`, or `SHOPIFY_ADMIN_API_TOKEN` if the store already has a legacy custom app. `src/lib/shopify/admin.ts` exports `isAdminConfigured()`. The Shopify API version lives in one place, `SHOPIFY_API_VERSION` in `src/lib/shopify/client.ts`. Minimum to see products: `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` and `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN`. Before sharing a preview, set `PREVIEW_PASSWORD`: on `*.vercel.app` hosts the site refuses to open without it. Leave `NEXT_PUBLIC_ALLOW_INDEXING` unset until launch day.

## Folders

- `src/app` pages and routes: home, `collections/[handle]` (numbered pages at `/page/[n]` are plain links), `products/[handle]`, `cart` (with server actions), `holding`, `api/revalidate/shopify` (webhook), `sitemap.ts`, `robots.ts`, `llms.txt`.
- `src/proxy.ts` redirects, preview password, holding page. The decisions live in `src/lib/gate.ts` so tests can run them.
- `src/app/globals.css` the design tokens: CSS variables (`--background`, `--foreground`, `--muted`, `--line`, `--font-body`) that Tailwind classes such as `bg-background` and `text-foreground` read. Restyle the site here first.
- `src/lib/site.ts` site name, nav and featured collection. Edit this first.
- `src/lib/redirects.json` old-URL redirects, `[{ "from": "/old", "to": "/new" }]`, one hop.
- `src/lib/shopify` Storefront client, queries, cart, checkout link, webhook verification, cache tags.
- `src/lib/preview-exempt.ts` paths the password and holding page skip (webhooks, cron). Add every new webhook or cron route here, and make the route check its own secret.
- `src/lib/jsonld.ts` Product, Organization and BreadcrumbList structured data.
- `src/components` plain, neutral UI. The variant picker uses buttons (`aria-pressed`), never a native select.

## Agent rules

`AGENTS.md` holds the project rules for any coding agent. `CLAUDE.md` imports it with `@AGENTS.md`, so Claude Code reads the same file. Put Claude-only notes below the import.

## Security headers

`next.config.ts` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` and `Permissions-Policy` on every route, and, in production only, a `Content-Security-Policy-Report-Only` header. The policy only reports: it never blocks anything, so a mistake in it cannot break the shop. To read the reports, open a page of the preview in the browser with the console open: each load the policy would block shows as a line naming the directive and the host. Fix it (drop the load) or add the host to that directive. To enforce, rename the header to `Content-Security-Policy` after every page type shows a clean console on the preview. `Strict-Transport-Security` is not set here: check the live domain for it after the switch (stage 9). An add-on that loads from another host says which directive to extend.

## Share cards, robots and llms.txt

`shareMeta` in `src/lib/seo.ts` builds the Open Graph and Twitter tags for every page type; set `SITE.shareImage` for the default picture. `SITE.aiTraining` set to `'block'` makes `robots.txt` ask the AI training crawlers to stay out; `/llms.txt` lists the store's collections.

## Webhook

Add webhooks for `products/*`, `collections/*` and `inventory_levels/update` pointing at `https://<site>/api/revalidate/shopify`, format JSON. Webhooks created through the app's API (`webhookSubscriptionCreate`) are signed with the app's client secret. Webhooks made by hand in Shopify admin > Settings > Notifications use the key shown there. Put the matching one in `SHOPIFY_WEBHOOK_SECRET`. Product changes refresh the product and every collection list.

## Holding page

Set `MAINTENANCE_KEY`: everyone sees `/holding` (HTTP 503). Open any URL with `?team=<key>` to get past it for 24 hours. Remove the variable to open the site.
