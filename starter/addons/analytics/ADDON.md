# Add-on: analytics (Google Analytics 4)

Page views for the live site in Google Analytics 4, through Google's own script loaded with `next/script`. No npm packages. It stays silent on preview and local hosts, so test visits never reach the numbers. It does nothing on its own for checkout: that runs on Shopify (see post-copy step 5).

## Env vars (add to `.env.local` and Vercel)

| Name | Where to find it |
|------|------------------|
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics > Admin > Data streams > your web stream: the Measurement ID, `G-` followed by letters and digits. Public. A value of any other shape renders nothing. |

## Shopify scopes

None.

## Files it adds

`src/components/Analytics.tsx`, `src/lib/analytics.ts`, `src/lib/analytics.test.mjs`.

## Core files it replaces

None.

## Post-copy steps

1. Add `<Analytics />` inside `<body>` in `src/app/layout.tsx` and import it from `@/components/Analytics`.
2. Fill the env var in `.env.local` and Vercel, then redeploy (a `NEXT_PUBLIC_` value is built into the code).
3. Extend the report-only policy in `next.config.ts` (the policy would otherwise log Google's scripts as blocked): add `https://www.googletagmanager.com` to `script-src`; add `https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com` to `connect-src`; add `https://*.google-analytics.com https://*.googletagmanager.com` to `img-src`.
4. In GA4, open the enhanced measurement settings of the web stream and check the page-view setting for browser history changes. The store moves between pages without full page loads, and Google says that setting controls whether the event is sent on history changes. Do not assume it is on.
5. Connect the same GA4 property to the Shopify store through the Google & YouTube sales channel, so checkout events arrive. Checkout runs on Shopify's host, not on this site, so this code cannot see it. Shopify's help says certain ecommerce events are then tracked automatically; read in GA4 which ones arrive.
6. Consent. If the store has visitors from places with consent rules, ask the person how consent is handled before turning this on. A consent banner is a new visual component: mock 2 or 3 options first (stage 4, free-form path). This add-on makes no legal claim.
7. `npm test`.

## Traps this code already handles

The measurement ID goes into script text, so it is checked against the exact shape `G-` plus letters and digits first; anything else renders nothing. The host check runs in the browser (`src/lib/host.ts`: a review host is never public, even if `NEXT_PUBLIC_SITE_URL` names one), so the pages stay static. Both scripts load lazily, after the page is usable. `host.ts` has no override, so a preview host cannot be switched on for a test.

## End-to-end test

The count starts only on the live host, so this test runs after switch day, in stage 9 "After the switch". Open two pages on the live domain and see two page views in GA4 Realtime. Place the stage 7 style test order and check that the purchase shows in GA4. If the sale's source is lost at checkout, set up cross-domain measurement in GA4 (read Google's help on cross-domain measurement). Before switch day, check only that `npm test` passes and that a preview page loads no request to `googletagmanager.com`.

This add-on has not run against a live GA4 property yet.
