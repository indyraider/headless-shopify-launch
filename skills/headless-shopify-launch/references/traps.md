# Traps, by stage

Each item came from a real headless Shopify build. Read the section for your stage before you start it. Stage 4 (add-ons) uses the Accounts and sign-in, Content and Email sections, plus the search items under Catalogue.

## Stage 3: Starter code

- Pin the dev server port. Check it is free before starting.
- Test locally on `http://127.0.0.1:<port>`, not `localhost`. Browsers send every `localhost` cookie from your other local projects, Next answers 431 on server-action POSTs, and Add to cart shows "This page couldn't load".

## Stage 6: Catalogue

- Products and collections not on the Headless channel do not show, and a linked collection off the channel returns 404. Count Headless-channel products and compare with active products. Add a webhook or script that publishes new ACTIVE products with zero channels. Never bulk-publish point-of-sale-only items.
- Renaming a vendor empties smart collections whose rule matches the old name. Read the collection `ruleSet` before and after any vendor change.
- A malformed catalogue or search query returns everything, not nothing. Dry-run counts before a bulk change and validate query input. Test the "no match" case on purpose.
- `menuUpdate` replaces the whole menu. Snapshot, edit, diff, then push.
- Shopify has no webhook topics for pages or blog posts (checked on the 2026-10 topic list). Content from them refreshes only on a timer or a redeploy.
- Product webhooks do not refresh collection-list caches. Revalidate the collection pages too.
- A sale shows only when compare-at price is above price. Automatic discounts show only at checkout.
- A $0 product may be a deliberate dummy (a fee line, a gift option). Check before "fixing".
- `metafieldDefinitionDelete` with `deleteAllAssociatedMetafields` wipes the values on every product. Probe it on a throwaway definition first.
- Probe each Admin mutation against the live schema before use. Read back every bulk write.

## Stage 2 and 4: Accounts and sign-in

- Admin tokens: stores can no longer create custom apps with a fixed `shpat_` token. Use a Dev Dashboard app (dev.shopify.com), release it, install it on the store, and exchange Client ID plus Client secret for a 24-hour token (`client_credentials`). It works only for stores in the app's organization.
- The Dev Dashboard install picker lists every store in the organization, the live store included. Read the store name before you click install.
- API versions: each Shopify API version is supported about 12 months, and a retired version is silently answered by the oldest supported version. Pin one current version in one constant, and bump it when you start a store.
- A free development store keeps a storefront password. Shopify's hosted checkout redirects to `/password` until the browser has entered it. Paid stores without a password are not affected.
- Webhook secrets: webhooks created through the app's API are signed with the app's Client secret; webhooks made in Settings > Notifications use the key shown there.
- Sign-in needed seven fixes in one build. On day one register the callback URI, JavaScript origins and logout URI for BOTH preview and live domains.
- Pin `redirect_uri` to the configured site URL, not the request host.
- A sign-in return path checked with the URL parser can still leave the site: `/.//evil.example` normalises to the path `//evil.example`, which the browser reads as another host. Reject any parsed path that starts with `//`, and keep these spellings in the tests.
- The public client needs Origin and User-Agent headers on token calls.
- Test sign-in on both hosts before switch day.

## Stage 7: Preview

- Two password layers at once (Vercel Authentication plus the site's Basic auth) lock testers and webhooks out. Keep one layer.
- Basic auth runs on non-live hosts only, never on the live domain.
- The preview password and the bot firewall blocked webhooks (eight fixes in one build). Exempt the webhook paths from both and send a test webhook after every deploy.
- Bot protection blocks your own scripts with 429. Add a temporary IP bypass and remove it after.
- Environment changes need a redeploy.
- Vercel CLI 65 (Nov 2026): `vercel env add NAME production` is deprecated; use `--environment production`. A `NEXT_PUBLIC_` name that looks like a key (the Shopify storefront token) is refused until you add `--type config` (public by design) or rename it and use `--type secret`. The refusal prints as JSON and adds nothing, so read the output.
- A project made with `vercel project add` (or `project create`) has no framework set, and the first deploy fails with "No Output Directory named public". Put `{ "framework": "nextjs" }` in `vercel.json`, or let `vercel link` create the project.
- `vercel link` appends `VERCEL_OIDC_TOKEN` to `.env.local`. It is short-lived; never copy it to Vercel env.
- Environment variables scoped to one branch break builds on other branches.
- Basic-auth credentials inside a URL break in-page requests. Log in once, then use the plain URL.

## Stage 4: Content

- The CMS request quota ran out. Cache fetches (force-cache with tags) and use ONE publish webhook that revalidates by tag. New document types must join the webhook filter.
- Sanity datasets are public-readable. Only drafts and ids that start with a dot are private. Keep private records elsewhere.

## Code, any stage

- Tailwind 4 scans comments. Class text in square brackets inside a comment breaks the CSS build with no error. Unnamed `@keyframes` are dropped.
- Repo paths with spaces break `import.meta.url` main-guards in scripts. Use `pathToFileURL`.
- A held commit ships with the next push. Hold work by leaving it uncommitted.
- Keep one working branch. A side branch sat unmerged for three and a half months.

## Stage 4: Email

- Klaviyo returns 202 for events it then drops (fake domains such as example.com). Test with a real-domain address and read the profile back.
- Server-side profile sync needs a private key or it silently does nothing.
- Klaviyo revenue includes in-store orders. Never call it email sales.

## Stage 8 and 9: Launch

- The old Shopify theme kept serving on the checkout host. Install a forwarding theme on the old store.
- Never password-protect the Online Store. It blocks headless checkout.
- Shop Pay built a bare cart link. Route it through the Storefront cart.
- Shopify Markets with one market means checkout ships only there. List every shipping country.
- Redirects needed five more fixes after launch. Export stored redirects and check every old URL before switch day.
- Live forms sent nothing when the email key was missing. Test every form's real send path.
- A "Show more" button on a collection hides products from Google. Use real links or linked pagination.
- Empty collections served as soft 404s. Noindex them or redirect.

## Stage 10: After launch

- GA4 purchases fire on the checkout host, so landing-page reports miss sales.
- Rank-checker bots inflate Search Console impressions. Impressions far above search volume with zero clicks are bots, not demand.
- Google result links can show as `google.com/goto`. Never store google.com as a ranking site.
- A third-party SEO app silently rewrote titles. Read the Shopify field back after any SEO app change.
- Take the baseline with a fixed method before cutover, and repeat that method.
