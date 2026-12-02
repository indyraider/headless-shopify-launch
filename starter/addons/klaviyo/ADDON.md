# Add-on: klaviyo (email sign-up)

A newsletter form that creates the profile, subscribes it to a list, and reads the profile back before saying "done". Server side with the private key. No npm packages.

## Env vars

| Name | Where to find it |
|------|------------------|
| `KLAVIYO_PRIVATE_KEY` | Klaviyo > Settings > API keys > Create private API key. Secret. Scopes: Profiles: Full access (read and write), Lists: Full access, Subscriptions: Full access. Without a private key a server-side sync silently does nothing. |
| `KLAVIYO_LIST_ID` | Klaviyo > Lists & Segments > open the list; the ID is in the URL and in the list's Settings. Public. |
| `NEXT_PUBLIC_KLAVIYO_COMPANY_ID` | Optional. Klaviyo > Settings > API keys, "Public API key / Site ID". Public. Only for the browser script in `KlaviyoOnsite`. |

## Shopify scopes

None.

## Files it adds

`src/lib/klaviyo.ts`, `klaviyo.test.mjs`; `src/app/api/subscribe/route.ts`; `src/components/NewsletterForm.tsx`, `KlaviyoOnsite.tsx`.

## Core files it replaces

None.

## Post-copy steps

1. Add the form to `src/app/layout.tsx` under `{children}`: `<footer className="mx-auto max-w-5xl px-4 py-8"><NewsletterForm /></footer>` and import it from `@/components/NewsletterForm`.
2. Optional: add `<KlaviyoOnsite />` inside `<body>` in the same file if the person wants Klaviyo's tracking script or its own pop-up forms.
3. `npm test`. The Klaviyo revision (`2025-10-15`) and the subscription scopes were written from Klaviyo's documentation and were not run against a live account while this add-on was written: the test below proves them.
4. Security headers: if you add `<KlaviyoOnsite />`, it loads `https://static.klaviyo.com`. Add that host to `script-src` in the report-only policy in `next.config.ts`. Klaviyo's script may load more from other Klaviyo hosts: open a page on the preview with the console open and add each host it reports, to the directive named in the report. The sign-up form itself posts to `/api/subscribe` on this site and needs nothing.
5. Protect the form before it goes live. `/api/subscribe` has no rate limit, and the hidden bot field does not stop a script that posts straight to the route. A script could sign up other people's addresses, which brings spam complaints and a bigger Klaviyo bill. Turn on double opt-in for the list in Klaviyo (Lists & segments > the list > Settings), and add a Vercel Firewall rate-limit rule on `/api/subscribe` (for example 5 requests per minute per IP).

## End-to-end test

Use a real-domain address you own (Klaviyo answers 202 for fake domains such as example.com and then drops the event). Submit the form: it shows "You are on the list." Then open the profile in Klaviyo (Profiles, search the email) and confirm it exists and is subscribed to the list. A bad address shows an error; a failed Klaviyo call shows an error, never a success. Never call Klaviyo revenue "email sales": it includes in-store orders.
