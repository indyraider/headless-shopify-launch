# Stage 9: Switch day

**Inputs:** stage 8 done; the person is at their computer and has a free hour; the domain registrar or DNS login works. Read `browser.md`. Brand-new store with no old site: do steps 1, 3 (just the records), 4, 5 and 6, and skip the old-store and redirect parts.

**Who:** The person clicks DNS and Shopify domain settings, or hands Chrome the screen once signed in. Claude reads current values, checks, and watches. The person types every password and code.

Dashboards move. Screenshot before each click.

## Launch without a domain

When Decisions says the shop opens on its production vercel.app address before it has a domain:

1. In the Vercel Production environment only, set `NEXT_PUBLIC_SITE_URL` to the exact production address (`https://<project>.vercel.app`) and `LIVE_ON_VERCEL_APP=true`. Leave `PREVIEW_PASSWORD` set: every other vercel.app host (each preview deployment has its own) keeps the password.
2. Redeploy production. Check as an ordinary visitor that the production address opens with no password prompt, and that a preview deployment's address still asks for one.
3. Keep `NEXT_PUBLIC_ALLOW_INDEXING` off until the real domain is pointed: search engines would index the vercel.app address and have to move later.
4. On the day a domain is pointed, run the steps below, set `NEXT_PUBLIC_SITE_URL` to the domain, and delete `LIVE_ON_VERCEL_APP`. Register the domain in the Customer Account settings (callback, origin and logout) before that deploy, or sign-in fails with "redirect_uri mismatch".

## Before the day

- Write down the date and the time. About an hour of work plus waiting on the certificate. Prefer a quiet hour for the shop.
- Day before: rerun the old-URL check, take a rankings snapshot with the baseline method, and list the 3 best-selling pages to test after the switch.
- Pick a one-word team pass for the holding page.
- Lower the DNS TTL (refresh time) on the domain's records to 5 minutes a day ahead, so an undo takes minutes. Skip if the host does not allow it.

For an existing store, also do these. A brand-new store skips them.

- Pick a date outside the peak sales weeks and any planned sale, with two calm weeks after it.
- Every app listed in LAUNCH.md Decisions has its replacement working on the preview, or a signed "drop". An undecided app stops the switch.
- Tracking snapshot on the old site: which tags fire for page view, add to cart and purchase, and yesterday's purchase count per tool. After the switch, check the same tags on the new site, with the purchase on the checkout host.
- Write the switch-back plan in LAUNCH.md under "Undo steps" before the day: the old theme stays in the theme library untouched (never delete or edit it), its apps stay installed and paid until stage 10 is done, the old DNS values, who decides (the person), and what triggers it (checkout fails, or orders drop by more than a third for a day). "If something goes wrong" below says how to undo.

## On the day

1. **Holding page on (Vercel, 5 min).** In Production environment variables set `MAINTENANCE_KEY` to the team word and `NEXT_PUBLIC_ALLOW_INDEXING` to `true`. Leave `PREVIEW_PASSWORD` as it is. Redeploy. Check: the holding page shows, and adding `?team=<word>` once opens the real site. Nothing public changes yet.
2. **Checkout subdomain primary (Shopify, 2 min).** Right before step 3, in Shopify's domain settings set the checkout subdomain as primary. From then on Shopify sends old-store visitors to the checkout address, so keep the gap to step 3 short. Touch no other domain entry.
3. **Point DNS at Vercel (DNS host, 3 min).** First read the current records for the apex and `www` and write them into LAUNCH.md under "Undo steps" (type, name, value). Then set the apex A record and a `www` A record to the values Vercel's domain screen recommends. Set proxy status to DNS only if the host proxies by default. Leave mail, TXT and the checkout record alone.
4. **Wait for the certificate (5 to 15 min).** Claude polls `https://<domain>` until it answers without a certificate error. Visitors meanwhile see the holding page; some browsers warn for a few minutes.
5. **Test behind the holding page (20 min).** The person opens `https://<domain>/?team=<word>` once, then: places a real cheap order (refund it in Shopify afterwards), signs in with a customer account (if the accounts add-on is on), submits each form and checks the message arrives. Claude checks: checkout lands on the checkout subdomain; old URLs redirect in one hop; http to https and www to apex are one hop each; `robots.txt` and the sitemap are open; no page carries noindex; analytics fires, including a purchase event on the checkout host.
6. **Open the doors (Vercel, 2 min).** Delete `MAINTENANCE_KEY` from Production and redeploy. Claude loads home, a product, a collection, a content page and the cart as an ordinary visitor and confirms no password prompt appears.
7. **Tell search engines (10 min).** Search Console, Sitemaps: submit the new sitemap and remove the old Shopify sitemap entries. Do the same in Bing Webmaster Tools if the person has it.

## If something goes wrong

Use the undo steps saved in step 3. Typical order: restore the apex and `www` records to the old values, then set the old domain primary again in Shopify. Expect about 10 minutes at a 5-minute TTL. Tell the person before undoing; they decide.

## Checks

The Launch group of `seo-launch-checklist.md` ("After the switch") passes, plus the test order shows in Shopify.

## Done when

The live domain serves the new site and old URLs redirect.

## LAUNCH.md

Stage 9 = done with the time of the switch, the undo steps (kept for a week), and what was tested. Next step = stage 10.
