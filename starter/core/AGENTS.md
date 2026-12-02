# Project rules

This is a headless Shopify store: Next.js (App Router) on Vercel, products read from the Shopify Storefront API, checkout on Shopify's hosted checkout. These rules apply to any coding agent that opens the project, with or without the plugin that built it.

## Start here

Read `LAUNCH.md` first. It holds the plan, the decisions, the stage in progress and the next step. If the headless-shopify-launch plugin is installed, use its skill for stage work. Without it, follow `LAUNCH.md`'s "Next step" and the rules here.

## Commands

- `npm install`
- `npm run dev -- -p <port>`: use the one port recorded in `LAUNCH.md`, and check nothing else serves it first. Open `http://127.0.0.1:<port>`, not `localhost`: `localhost` sends cookies from the person's other local projects, and Add to cart then fails.
- `npm test`, `npm run typecheck`, `npm run lint` (if the project has it), `npm run build`.

## Where things live

- `src/lib/site.ts`: site name, navigation, featured collection, default share picture, AI training setting. Edit this first.
- `src/app/globals.css`: the design tokens (CSS variables). Restyle here before touching components.
- `src/lib/shopify/`: Storefront client, queries, cart, checkout link, webhook check, cache tags.
- `src/lib/seo.ts`: indexing, robots rules, share-card tags, `llms.txt` body. `src/lib/jsonld.ts`: structured data.
- `src/proxy.ts` with `src/lib/gate.ts` and `src/lib/preview-exempt.ts`: redirects, preview password, holding page. Add every new webhook or cron path to `preview-exempt.ts`, and make the route check its own secret.
- `src/lib/redirects.json`: old-URL redirects, one hop each.
- `scripts/`: key checks, store facts, redirect export, old-URL check, publish-to-Headless.

## Rules

- Keys: never print one, never commit one. They live in `.env.local` and Vercel. `.env.example` lists the names only.
- One working branch, in this one folder. Do not create side branches, worktrees or copies of the project.
- The working rules recorded in `LAUNCH.md` Decisions ("Working rules") are binding. Obey each one that is on: mock 2 or 3 options before a new visual decision, screenshots at 1440 px and 390 px before a layout is called done, no native browser controls (select, checkbox, date picker, alert, confirm).
- Ask before anything that costs money, deletes something, or changes what the public sees.
- Read back every bulk write: query the data again and compare. A write call that returns success does not prove the data changed.
- Before you run a Shopify Admin mutation you have not used before, check it against the live schema.

## Store facts that bite

- A product shows on the site only when it is on the Headless sales channel.
- The Shopify API version is one constant, `SHOPIFY_API_VERSION`, set in `src/lib/shopify/client.ts` and again in `scripts/lib/shopify.mjs` (and in `scripts/search-index.mjs` with the search add-on). Bump every copy each quarter. The routine is in the plugin's `stage-10-after-launch.md`, section "Upkeep, every quarter".
- Indexing stays off until launch day (`NEXT_PUBLIC_ALLOW_INDEXING`).
- Every `*.vercel.app` host needs the preview password (`PREVIEW_PASSWORD`).
- Create webhooks through the Admin API, so the signature matches `SHOPIFY_WEBHOOK_SECRET`.

## Add-ons

The add-ons installed are listed in `LAUNCH.md` Decisions. Each one's notes (keys, files, post-copy steps, test) are in `docs/addons/<name>.md`.

## Finishing work

Run the tests and the typecheck. Show the real output. Update `LAUNCH.md`: record as done only what ran and passed.
