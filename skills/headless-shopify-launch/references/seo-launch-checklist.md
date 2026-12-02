# SEO launch checklist (the go-live gate)

Claude runs each check and records the result and its evidence. Every item passes, or the person signs an exception in LAUNCH.md. A brand-new store skips Baseline and Redirects.

Script names refer to `scripts/` in the project (copied from the plugin in stage 3).

## Baseline (two weeks before; existing store with traffic)

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Search visits and top pages recorded | Shopify analytics or Search Console export, same date range | Numbers saved in LAUNCH.md with the method |
| Top 50 queries and their positions recorded | Rank tool or Search Console, fixed method | File saved; method written down |
| Old URL list built | Old sitemap plus stored redirects plus top pages | List saved, with count |

## Redirects (existing store)

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Stored redirects exported | `scripts/export-redirects.mjs <projectDir> --write` | File saved; count matches the admin |
| Every old URL resolves | `scripts/check-old-urls.mjs <urlsFile> <previewUrl>` | Every URL ends on 200 in one hop, or a deliberate 410 |
| No redirect chains or loops | Same script output | Zero chains over one hop |
| http to https, www to apex | `curl -sI` on both | One hop each |

## Pages and tags

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Unique title and description on every template | Fetch home, collection, product, content page | Present, under 60 and 160 characters, not duplicated |
| Canonical tag points at the live domain | Fetch pages, read the tag | Absolute URL on the live domain |
| Product structured data valid | Fetch a product page, read JSON-LD | Name, price, availability, image present |
| No stray noindex | grep rendered HTML and headers on live-facing pages | None, except deliberate ones (cart, account) |
| Empty collections handled | List collections with zero products | Each is noindex or redirected |
| Every page type has share-card tags | `curl -s <url> \| grep -o '<meta property="og:[^>]*>'` on home, a collection, a product (and a post) | `og:title`, `og:description`, `og:image` and `twitter:card` on each |
| Images have alt text and sensible sizes | Crawl a sample of pages | No missing alt on content images |

## Crawling

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| `robots.txt` allows crawling on the live domain only | Fetch it on live and preview hosts | Live: allow; preview: disallow |
| AI training decision made and recorded | Read LAUNCH.md Decisions, row "AI training crawlers", and `SITE.aiTraining` | Row says allow or block, and the setting matches |
| `robots.txt` shows the expected groups | Fetch it on the preview with indexing on | Allow: one `*` group. Block: also a group naming the training crawlers with `Disallow: /` |
| `/llms.txt` lists the collections | Fetch it on the preview with indexing on | 200, one link per non-empty collection, plus Home and Sitemap |
| Sitemap lists real pages | Fetch `/sitemap.xml`, sample 20 URLs | All 200, none redirected |
| Collection pages link to every product | Fetch with JavaScript off (curl) | Each product is a real link, or pagination is linked |
| Internal links are not behind buttons only | grep for "show more" patterns | Real anchors exist |

## Things that broke on the day in a past build

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Sign-in callback, origin and logout URI exist for the live domain | Chrome: read the Customer Account settings | All three list the live domain |
| Every form sends to a real inbox | Submit each form with a real address | Message arrives; env key present |
| Analytics fires, including purchases on the checkout host | Chrome: network tab on a test order. With the analytics add-on, GA4 sees nothing on preview by design: this runs after the switch (see "After the switch") | Page view and purchase events seen |
| Third-party scripts do not shift layout on a phone | Screenshots at 390 wide, watch the first 5 seconds | No visible jump; popup does not move content |
| Preview password is off on the live domain | Fetch the live host with no credentials | 200, no 401 |
| Old Shopify store will forward, not compete | Check the plan in LAUNCH.md | Forwarding theme step listed for after launch |

## Accessibility

Run on home, a collection, a product and the cart, at 1440 and 390 px wide. Automatic scans find only part of the problems, so the keyboard pass is not optional.

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Automatic scan | The site-accessibility-check plugin, if installed (`/plugin marketplace add indyraider/site-accessibility-check`, then `/plugin install site-accessibility-check@site-accessibility-check`: an axe scan at 1440 and 390 plus a keyboard test), or `npx lighthouse <url> --only-categories=accessibility` | Passes, or each fault is fixed |
| Keyboard pass | Chrome: Tab through each page | Tab reaches every control in a sensible order; focus is always visible; a menu or dialog keeps focus inside while open and Escape closes it |
| Pictures | Read the HTML | Every picture has alt text; decorative ones have empty alt |
| Forms | Read the HTML | Every form field has a label |
| Text contrast | Read the colour tokens and the pages | At least 4.5 to 1 |

A fault that stays goes in the sign-off table in LAUNCH.md like any other exception.

## Speed

Run Lighthouse on the preview for home, a collection and a product, with the default phone profile. Lighthouse is a lab test: it reports LCP and CLS. INP needs real visitors, so read it in Search Console after launch (stage 10).

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Largest Contentful Paint (LCP) | Lighthouse performance report | Within 2.5 seconds |
| Cumulative Layout Shift (CLS) | Same report | 0.1 or less |

The preview asks for the password. This one command builds the Basic-auth header from `.env.local` inside Node and passes it to Lighthouse, so the password is never typed, printed or put in the shell history (it does show in the computer's process list while the run lasts):

```
node -e "process.loadEnvFile('.env.local');const{PREVIEW_USER:u='preview',PREVIEW_PASSWORD:p}=process.env;require('node:child_process').execFileSync('npx',['lighthouse',process.argv[1],'--only-categories=performance','--output','json','--output-path',process.argv[2],'--quiet','--extra-headers',JSON.stringify({Authorization:'Basic '+Buffer.from(u+':'+p).toString('base64')})],{stdio:'inherit'})" <url> <file>.json
```

Read `categories.performance` and the `largest-contentful-paint` and `cumulative-layout-shift` audits in the JSON. Never print the command with the header filled in. If a number fails, check the common causes first:

- The first big picture is not prioritised, or is larger than it is shown.
- Third-party scripts and pop-ups load early or shift the layout.
- Web fonts have no fallback of a similar size.

## Security headers

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Headers present on the preview | `curl -sI <preview url>`, with the preview login loaded from `.env.local` the way the Speed command does, never typed into chat | `x-content-type-options`, `referrer-policy`, `x-frame-options`, `permissions-policy` and `content-security-policy-report-only` all listed |
| The report-only policy is clean | Chrome: console on home, a collection, a product, the cart and each add-on page | No policy report, or each is fixed or its host added to the policy |
| HSTS on the live domain | After the switch: `curl -sI https://<domain>` | `strict-transport-security` listed. If missing, add it in `next.config.ts` then (stage 9, "After the switch") |

## Day before

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Old-URL check rerun | `scripts/check-old-urls.mjs` | Clean |
| Rankings snapshot | Baseline method | Saved |
| Undo steps written | Read the current DNS records | Values stored in LAUNCH.md |
| Test order passes on preview | Admin API order lookup | Order found, refunded |

## After the switch

| Check | How Claude checks | Pass |
|-------|-------------------|------|
| Live domain loads over https | `curl -sI https://<domain>` | 200, valid certificate |
| Sitemaps submitted, old ones removed | Chrome: Search Console | New listed, old gone |
| Real order on the live domain | Admin API | Order found, refunded |
| `strict-transport-security` on the live domain | `curl -sI https://<domain>` (see Security headers) | Header listed, or added in `next.config.ts` |
| Analytics counts (analytics add-on) | Open two pages on the live domain; Realtime in GA4; after the real order, check the purchase in GA4 | Two page views and the purchase seen. If the sale's source is lost at checkout, set up cross-domain measurement in GA4 |
| No unredirected 404s in the first day | Host logs | Zero real ones |
