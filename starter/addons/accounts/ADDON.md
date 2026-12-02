# Add-on: accounts (customer sign-in)

Sign-in with Shopify's Customer Account API (passwordless, hosted by Shopify), an account page with order history, sign-out. Tokens live in an encrypted httpOnly cookie. No npm packages.

## Env vars (add to `.env.local` and Vercel)

| Name | Where to find it |
|------|------------------|
| `SHOPIFY_SHOP_ID` | The number in the Customer Account API URLs: Shopify admin > Sales channels > Headless > your storefront > Customer Account API settings. The same page lists endpoints like `https://shopify.com/authentication/<number>/...`. |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | Same page. Public value. |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET` | Optional. The Headless channel issues no secret (public client); leave empty. |
| `SESSION_SECRET` | Make one: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Secret. Changing it signs everyone out. |
| `AUTH_OWN_ORIGIN_HOSTS` | Optional. Comma-separated hostnames that sign in on their own origin, for example the preview host. Without it every host signs in on `NEXT_PUBLIC_SITE_URL`. |

## Shopify scopes

No Admin API scope. In the Headless channel's Customer Account API settings, register all three for the preview host AND the live domain (both, now, so switch day has no failed sign-in):

- Callback URI: `https://<host>/api/auth/callback`
- JavaScript origin: `https://<host>`
- Logout URI: `https://<host>/`

## Files it adds

`src/lib/customer/seal.ts`, `session.ts`, `shopify.ts`, `origin.ts`, `seal.test.mjs`; `src/app/api/auth/login/route.ts`, `callback/route.ts`, `logout/route.ts`; `src/app/api/account/me/route.ts`; `src/app/account/page.tsx`, `layout.tsx` (noindex).

## Core files it replaces

None.

## Post-copy steps

1. Add `{ label: 'Account', href: '/account' }` to `SITE.nav` in `src/lib/site.ts`.
2. Fill the env vars, register the URIs above, redeploy (env changes need a redeploy).
3. Sign-in cannot be tested on `127.0.0.1` or `localhost`: Shopify wants https callbacks. Test on the Vercel preview URL. If the preview host differs from `NEXT_PUBLIC_SITE_URL`, put it in `AUTH_OWN_ORIGIN_HOSTS` and register it.
4. `npm test` (covers the cookie sealing and the return-path check).
5. Security headers: Sign in is a plain link to this site's own `/api/auth/login`, which redirects to Shopify, and the account page calls `/api/account/me` on this site. The report-only policy in `next.config.ts` needs no change.

## Traps this code already handles

A login started on any host other than the configured site (or a host in `AUTH_OWN_ORIGIN_HOSTS`) is first redirected to the same path on the configured site, so the login cookie and the callback share one host. The redirect address is pinned to the configured site, not the request host. The token calls send Origin and User-Agent. The refresh token is saved back after every use (Shopify rotates it). The return path accepts only local paths.

## End-to-end test

On the preview host: open `/account`, press Sign in, enter an email, type the emailed code, land back on `/account` showing the email and orders. The orders need a test order placed with the same email (stage 7: sign in and out in step 8b; the orders list after the step 9 test order placed with the same email). Press Sign out: Shopify's page appears, then the home page; `/account` shows Sign in again. Repeat on the live domain before switch day. The GraphQL fields in `api/account/me/route.ts` were not run against a live store while this add-on was written: if orders do not show, check the server log for the Customer Account API error.
