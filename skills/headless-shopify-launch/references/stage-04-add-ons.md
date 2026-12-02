# Stage 4: Add-ons

**Inputs:** stage 3 done (the core store runs locally with real products). Read the matching sections of `traps.md` (accounts and sign-in, content, email). Read `browser.md` before any Chrome work.

**Who:** Claude explains, builds and tests. Chrome does the dashboard settings. The person picks, signs in, approves any cost and checks real emails.

The core store works without any add-on. Nothing here is required for a store that does not already use the tool. The interview turned nothing on, so every add-on is the person's choice, made now. One exception: a live store that already uses an email tool such as Klaviyo, customer accounts with order history, a search app, or GA4 needs the matching add-on before switch day (see LAUNCH.md Decisions, row "Required before switch day").

This stage runs before look and feel (stage 5). Why: sign-in pages, a search box and a sign-up form are screens, and the design pass should cover them in one go.

## Pick the add-ons

1. Show the list in plain English with one AskUserQuestion call. An add-on marked required in LAUNCH.md shows as already picked, with the reason: switching without it breaks sign-up forms, flows or sign-in that customers use today. The person can still change the choice, but say what breaks. The person picks any number, none, or something else. Say what each one means for them:
   - **Sanity** (a separate editing screen for blog posts and pages). Free tier covers most small shops, one more account. Like writing in a blog tool, with the shop pulling the posts in.
   - **Shopify content** (pages and blog posts written inside Shopify admin). No extra account, less layout freedom. Same web addresses as a Shopify theme, so a store moving over needs no redirects for them.
   - **Customer accounts** (sign in, order history). Uses Shopify's own sign-in. Customers keep their history and never set a password.
   - **Search** (typo-tolerant instant results, from Typesense Cloud). A paid cluster, so the person approves the price first. Without it, customers browse collections.
   - **Email** (sign-up form, from Klaviyo). Collects addresses into a list. Welcome and abandoned-cart emails are built inside Klaviyo.
   - **Analytics** (visit counts, from Google Analytics 4). Counts page views on the live domain only, never on preview or local visits. Checkout runs on Shopify, so purchases need the store connected to the same Google property. Like a door counter for the shop.
   Sanity and Shopify content do the same job. Offer one or the other, never both.
2. Recommend a content system from the plain facts in the interview: who edits pages, whether a blog is wanted, how many posts to bring over. A small team that does not code and wants a blog points to Sanity. One person who only needs about, contact and policy pages points to Shopify content. Nobody editing pages after launch points to none: pages live in code and Claude changes them on request. Put the recommended option first.
3. Free-form request ("I want a wishlist", "product reviews", a store locator): it is not in the starter. Treat it like any new feature. Write a short plan into LAUNCH.md (what it does, what it needs, how it is tested). If the mock-options rule is on, mock 2 or 3 options and let the person pick. Get approval, build, then test end to end. Quote the time in minutes of Claude time.
4. Record the pick in the LAUNCH.md Decisions row "Add-ons". For a pick of none, write "none" and go on to stage 5.

## For each picked add-on

Do these in order: accounts and keys, copy the overlay, follow `ADDON.md`, test. Finish one add-on before starting the next.

1. **Accounts and keys.** Use the section below for that add-on. Write each key to `.env.local` and Vercel (`vercel env add NAME --environment production` and again with `--environment preview`, value piped from `.env.local`, never typed in chat). Run `node scripts/check-keys.mjs <projectDir>` and fix every FAIL.
2. **Copy the overlay.** Run `node <skill dir>/scripts/copy-starter.mjs <skill dir>/../../starter/addons/<name> <projectDir>`, where `<skill dir>` is the folder that holds `SKILL.md`. Files add or replace. Never use `cp -R`, rsync or a file manager. Why: the plugin's own `starter` folder can hold a `.env.local` and `node_modules` from the plugin author's testing, and a plain copy would put another store's keys into this person's project.
3. **Follow `ADDON.md`.** Do exactly what it lists: env vars, replaced core files, post-copy steps.
4. **Test end to end.** Use the test in `ADDON.md` and the notes below. A part is not done because the code compiles.

A test that needs a public https host cannot run on `127.0.0.1`. Mark it "deferred to stage 7" in the LAUNCH.md notes for stage 4, write the exact steps there, and move on. Stage 7 runs every deferred test on the preview link.

## Accounts and keys, per add-on

### Customer accounts

1. Chrome: in the Headless channel's Customer Account API settings, set the callback URI, JavaScript origin and logout URI for both the preview host and the live domain. Leave the live entries in now even though the domain is not switched yet; this saves a failed sign-in on switch day. If the preview URL is not known yet, return here after stage 7 step 1.
2. Read the shop ID and the client ID off the same page (the names are in `starter/addons/accounts/ADDON.md`). Make the `SESSION_SECRET` from the command in that file.

### Sanity

1. CLI: `npx sanity login` (person), `npx sanity init` or `sanity projects create`, `sanity datasets list`, then `sanity cors add <preview url> --credentials`.
2. Chrome (manage.sanity.io): create a read token and a write token. Read them off the page into `.env.local`.
3. Datasets are public-readable by default. Only drafts are private. Do not store anything private in documents.

### Shopify content

No extra account. The Storefront token needs the read-content permission: Headless channel, your storefront, Manage, Storefront API permissions, tick "Read content".

### Search (Typesense Cloud)

1. Chrome: create a cluster. Stop first and tell the person the plan name and monthly price. Wait for approval. Never click the purchase button without it.
2. Read the host, the admin key and a search-only key into `.env.local`.

### Analytics (Google Analytics 4)

1. Chrome: in Google Analytics, Admin, Data streams, open the web stream and read the Measurement ID (`G-` and letters) into `.env.local` as `NEXT_PUBLIC_GA_MEASUREMENT_ID`. If the store has no GA4 property, the person creates one in their own Google account.

### Email (Klaviyo)

1. Chrome: Settings, API keys. Create a **private** key with the scopes the add-on's `ADDON.md` lists (profiles and events write at minimum). Read the public company ID too. Write both to `.env.local`.
2. Why a private key: the server-side profile sync silently does nothing without it.

## Tests and traps, per add-on

### Content (Sanity or Shopify content)

1. Sanity: follow `starter/addons/sanity/ADDON.md`. The page and post types are in its `studio/` folder. Run the studio and ask the person to add one test post.
2. Cache the fetches (force-cache with tags) and create ONE publish webhook that revalidates by tag. Why: uncached fetches burn the CMS request quota fast. Any new document type must be added to the webhook filter.
3. Shopify content: follow `starter/addons/shopify-content/ADDON.md`. Shopify sends no webhook for pages or blog posts, so edits show after the one-hour cache interval or after a redeploy. Publish one test entry in admin and see it on the site (a redeploy shows it at once).
4. Test: publish, edit and unpublish a post. Shopify content shows each within an hour, or at once after a redeploy, so this test runs locally. For Sanity, the publish webhook needs a public host: the webhook part (each change shows within a minute, a wrong secret gives a 401) is deferred to stage 7. Locally, check that a published post shows on `/blog` and a draft does not.

### Sign-in (customer accounts)

1. Follow `starter/addons/accounts/ADDON.md`. Confirm the callback URI, JavaScript origin and logout URI exist for the preview host and the live domain.
2. Pin the redirect URI to the configured site URL, not the request host.
3. The public client needs Origin and User-Agent headers on token calls.
4. Test: Shopify sends sign-in back only to https addresses, so sign-in cannot run on `127.0.0.1`. Deferred to stage 7: create a customer, sign in and sign out on the preview host in step 8b, then see order history after the step 9 test order placed with the same email. Repeat on the live host before switch day (stage 8). Locally, check that `/account` renders the signed-out state and `npm test` passes.

### Search (Typesense)

1. Follow `starter/addons/search/ADDON.md`: run `node scripts/search-index.mjs` and confirm the document count equals the product count.
2. Create the sync webhooks from the Admin API (`webhookSubscriptionCreate`) so edits reach the index. They point at the public preview URL, so create them in stage 7 step 3.
3. Test locally: search a real product name with a typo. Search a term that matches nothing and confirm an empty result, not everything. A malformed query returns everything, so check this on purpose.
4. Deferred to stage 7: rename a product in Shopify admin, wait for the webhook, and confirm search finds the new name. Unpublish it from the Headless channel and confirm search no longer returns it.

### Email (Klaviyo)

1. Follow `starter/addons/klaviyo/ADDON.md`: wire the sign-up form and the server-side profile sync (needs the private key).
2. Test with a real-domain email address, not example.com. Klaviyo answers 202 and drops events for fake domains. Read the profile back to prove it stored. This test runs locally.
3. Never call Klaviyo revenue "email sales": it includes in-store orders.
4. Test every form through its real send path, including the contact form's email.

### Analytics (GA4)

1. Follow `starter/addons/analytics/ADDON.md`: add the component, extend the security policy, check the enhanced measurement setting, and connect the property to the store through the Google & YouTube sales channel.
2. Ask how consent is handled before turning it on, if the store has visitors from places with consent rules. A consent banner is a new visual component: mock options first.
3. Test locally: `npm test` passes and a preview page sends nothing to Google (the add-on is silent off the live host). The page-view and purchase tests need the live domain: deferred to stage 9 "After the switch". Write the steps into the LAUNCH.md notes for stage 4.

## Checks

- Every picked add-on has a recorded test with real output, or a deferred test written into LAUNCH.md.
- Add-ons the person declined are absent from the code, nav and env list.
- `npm test` and the typecheck pass with the overlays copied.
- `check-keys.mjs` passes for every service that is on.

## Done when

Each picked add-on is tested end to end, apart from the tests deferred to stage 7. A pick of none counts as done.

## LAUNCH.md

Stage 4 = done (or partial: list parts). Fill the Decisions row "Add-ons" with the picks. Record test dates, the deferred tests with exact steps (stage 7 runs them), and the screens the add-ons added (sign-in page, search box, sign-up form) so stage 5 covers them. Move any pending key to "Keys still missing" and any unapproved cost to "Waiting on the person".

## Coming back later

The person can return to this stage at any time, also after launch, to add an add-on. When LAUNCH.md exists and the person asks for an add-on, a search box, a sign-in or a new feature, re-enter here: read LAUNCH.md, show the Add-ons row, and run "Pick the add-ons" for the new request only. After launch, keep the live site working: test on the preview host first, ask before anything that changes what the public sees, and set the stage 4 row back to done when finished.
