# Stage 10: After launch

**Inputs:** stage 9 done; the baseline numbers. Read the After launch section of `traps.md`. A brand-new store has no baseline: the new site is compared against its own first two weeks (steps 1, 3 and 4 below).

**Who:** Claude checks, twice a day for three days, then daily for the rest of two weeks. The person watches Search Console and tells Claude about customer complaints.

## Steps

1. 404s: pull the 404 list from the host's logs at least daily (Vercel keeps request logs only about a day, so do not skip). Ignore tracking-pixel and bot paths. Add a redirect for each real old URL and note it. Brand-new store: there are no old URLs, so count real 404s per day; the count should fall to zero.
2. Orders: compare orders per day with a normal day. A drop of more than a third that lasts a day gets investigated at once: place a test order and read the checkout logs.
3. Search visits against the baseline, same method as before. Expect a dip in week 1 and recovery by week 2 or 3. Report the numbers, not a feeling. Brand-new store: skip this and compare Search Console coverage instead, week 1 against week 2: pages indexed should grow, with no new crawl errors.
4. Search Console: the person checks Pages for crawl errors and reads Indexing status. Claude lists what to look for.
5. Old Shopify store: install a forwarding (redirect) theme so it does not compete in Google. Never password-protect the Online Store; that blocks headless checkout.
6. Read analytics with care. Purchases fire on the checkout host, so landing-page reports undercount sales. Impressions far above search volume with zero clicks are usually rank-checker bots.
7. If a third-party SEO app is installed, read the Shopify title and description fields back after any change it makes.
8. After two weeks of real visitors, read INP, LCP and CLS in Search Console's Core Web Vitals report. Real visitors measure what the preview's lab test could not, INP above all.
9. At day 14, write a short report: 404 count by week, orders, search visits vs baseline, open problems.

## Upkeep, every quarter

Shopify releases a new API version every three months and supports each stable one for at least 12 months. A retired version is not refused: Shopify answers with the oldest version still supported, so the store changes behaviour without an error. Do these once a quarter, on the working branch.

1. Shopify API version: `grep -rn "SHOPIFY_API_VERSION" src scripts` finds the constant in `src/lib/shopify/client.ts` and in `scripts/lib/shopify.mjs` (and in `scripts/search-index.mjs` with the search add-on). Read the release notes for the new version, then bump every copy. Run `npm test`, the typecheck and `node scripts/check-keys.mjs .`. Deploy to the preview and send a test webhook. Place nothing on the live site until the preview passes.
2. Packages: `npm outdated` and `npm audit`. Fix what matters and test.
3. Next.js: `npx next upgrade` on the working branch, then the same checks as step 1.
4. Add-ons: read each installed add-on's notes (`docs/addons/<name>.md` in the project) for what it pins and check it is still current. The pins found today: Klaviyo's `revision` in `src/lib/klaviyo.ts`, and Sanity's API version in `src/lib/sanity/fetch.ts`.
5. After any design change, rerun the Speed and Accessibility sections of `seo-launch-checklist.md`.
6. Record the date and the versions in the LAUNCH.md stage 10 notes.

## Checks

- Zero unredirected real 404s in the last 3 days.
- Orders and search visits within the agreed range (brand-new store: 404s per day fall to zero, and indexed pages grow from week 1 to week 2).

## Done when

Two clean weeks of 404 log and search visits against baseline. A brand-new store has no baseline: done is real 404s falling to zero and Search Console pages indexed growing from week 1 to week 2, with no new crawl errors. Redirects, the SEO baseline and the old-store parts of switch day are marked `skipped` with the reason in LAUNCH.md.

## LAUNCH.md

Stage 10 = done with the report. Record post-launch work the person wanted (reviews, wishlist, locator) as a list and ask which to start. An add-on from the starter (accounts, search, email, content) is added by re-entering stage 4 (see its "Coming back later" section).
