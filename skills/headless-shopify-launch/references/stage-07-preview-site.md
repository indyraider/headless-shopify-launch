# Stage 7: Preview site

**Inputs:** stages 3 to 6 done, and the list of tests deferred to stage 7 in the LAUNCH.md stage 4 notes. Read the Preview section of `traps.md`. When you fix or test an add-on here, also read that add-on's `ADDON.md` and its section of `traps.md` ("Accounts and sign-in" for sign-in).

**Who:** Claude deploys and tests. The person places the test order and checks the password gate. Chrome for Vercel and Shopify dashboard settings.

## Steps

1. Deploy to Vercel: push the branch if the project is linked to git (the preview link comes from Vercel), otherwise `vercel deploy --prod` on the one working branch. Note the preview URL and write it into LAUNCH.md. Add it to the Shopify Customer Account settings (callback URI, JavaScript origin and logout URI) and to `AUTH_OWN_ORIGIN_HOSTS` on Vercel (see "If sign-in fails on the preview"), and to Sanity CORS, if not yet done.
2. Password gate: one layer only. Vercel Authentication stays off (stage 2). The site's own Basic auth runs on non-live hosts only and never on the live domain. Check: the preview asks for the password; the production domain, once added, will not.
3. Webhooks: create every webhook from the Admin API with `webhookSubscriptionCreate`, never by hand in the Shopify admin. Why: hand-made webhooks are signed with the key shown in Settings > Notifications, API-made ones with the app's Client secret, so `SHOPIFY_WEBHOOK_SECRET` must match the method. Point them at the preview URL.
4. Exempt the webhook paths from the preview password (middleware matcher) and from Vercel's bot firewall (bypass rule from stage 2).
5. Send a test webhook after every deploy and confirm a 200 in the logs. Redeploy after every environment variable change; running builds do not see new values.
6. If a script of your own gets blocked with 429 by bot protection, add a temporary bypass for your IP and remove it when done.
7. Environment variables scoped to one branch break builds on other branches. Scope to production and preview unless the person wants otherwise.
8. A free development store keeps a storefront password: checkout redirects to `/password` until the tester enters it once.
8b. Deferred add-on tests. Run every test that stage 4 deferred, on the preview link, and record the real output of each. Typical list: customer sign-in on the preview host (create a customer, sign in, sign out; the sign-in test needs an order to show, so check the order list right after step 9, signing in with the email used for the test order); search sync (rename a product and see search find the new name, unpublish it and see it leave search); the content publish webhook (publish, edit and unpublish a post, and a wrong secret gives a 401). Create the search sync webhooks in step 3 first. A test that fails goes back to stage 4 for that add-on only when the fix is a code change. A settings-only fix (a dashboard value or an environment variable) is done here in stage 7.
8c. Run through the site as a visitor: home, collection, product, variant choice, cart, checkout, each form.
9. Test order (never deferred past switch day, also on the fast track): person places a real cheap order or a Shopify test-mode order on the preview link, with the email of the test customer from step 8b, checks the confirmation email, and Claude finds it in the Admin API. Refund or cancel it afterwards.
10. Show the preview to the person on a phone and a desktop. Take screenshots at 1440 and 390 if the rule is on.

## If sign-in fails on the preview

First find which host the site used. In Chrome, after the preview password is entered, press Sign in and read the network requests. The request to `/api/auth/login` answers with a redirect. If the redirect goes to the live domain, `AUTH_OWN_ORIGIN_HOSTS` does not hold this host. If it goes to Shopify, the `redirect_uri` value in that address is the callback the site built. It must be registered in Shopify character for character.

| Symptom | Settings state behind it | Cause |
|---------|--------------------------|-------|
| Shopify shows "redirect URI not allowed" or "redirect_uri mismatch" | `AUTH_OWN_ORIGIN_HOSTS` holds the preview host (or `NEXT_PUBLIC_SITE_URL` is empty in the build) while the three addresses are not registered in Shopify for that host | The callback address the site built is not registered in Shopify |
| Sign-in lands on the live domain or the old theme | `AUTH_OWN_ORIGIN_HOSTS` is unset, or does not list the exact hostname the tester opened (a build-specific address is another hostname) | The starter sends the sign-in of every host not listed there to `NEXT_PUBLIC_SITE_URL` |

The fix is always both of these:

1. In Shopify, Headless, Customer Account API, register for the preview host: callback URI `https://<preview host>/api/auth/callback`, JavaScript origin `https://<preview host>` and logout URI `https://<preview host>/`.
2. On Vercel, set `AUTH_OWN_ORIGIN_HOSTS=<preview host>` for the Production and Preview scopes. The short preview link is a Production deploy, because step 1 uses `vercel deploy --prod`. Run `vercel env add AUTH_OWN_ORIGIN_HOSTS --environment production,preview --value "<preview host>" --type config --yes`. A hostname is not a secret, so the value on the command line is fine. Add `--force` when the variable already exists. Check with `vercel env ls`. Flags move between CLI versions: run `vercel env add --help` if it is refused.

Then redeploy (an environment change needs it) and retest. Do not change `NEXT_PUBLIC_SITE_URL`: it must stay the live address for canonical links and the sitemap.

## Checks

- Every deferred add-on test from stage 4 has passed on the preview link, or the failure is listed in LAUNCH.md.
- Preview asks for one password, once.
- A test webhook returns 200 after the latest deploy.
- The test order appears in Shopify with the right items and amount.
- `robots.txt` on the preview says disallow, or the site sends noindex on non-live hosts.

## Done when

A test order completes through checkout on the preview link.

## LAUNCH.md

Stage 7 = done. Record the preview URL, the result of each deferred add-on test, the deploy date, the webhook list (topics only) and the test order number.
