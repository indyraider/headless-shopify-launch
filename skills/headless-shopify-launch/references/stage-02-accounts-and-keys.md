# Stage 2: Accounts and keys

**Inputs:** approved LAUNCH.md. Read `browser.md` first. Read the Accounts and sign-in section of `traps.md`.

This stage covers the core store only: Shopify Storefront, the Shopify Admin Dev Dashboard app and Vercel. Keys for add-ons (Sanity, Typesense, Klaviyo, the Customer Account API) are made in stage 4, only for the add-ons the person picks.

**Who:** Claude uses command-line tools first. Claude in Chrome does the dashboard clicks in the person's signed-in browser. The person signs in, types passwords and 2-step codes, creates the Shopify store, and approves any cost.

Dashboards move. Take a screenshot first and describe what you see before every click. Do not rely on click paths written here; they name the idea, not the button.

## Which store, which login (before anything else)

1. List every place Claude can reach a Shopify store from: Shopify connectors or MCP servers in this session (ask each for its shop name), and each Chrome profile the browser tools are connected to (open the admin and read the store name off the screen). Show the list to the person with the store from LAUNCH.md beside it.
2. A connector or profile signed in to a different store (another brand, a live store, a playbook test store) is never used for this launch. Write that into the Decisions row "Which store and logins". Why: a write through the wrong connector changes another business's live store.
3. When the store is new, ask the person which Shopify login and which Chrome profile they will create it under, before they create it. If the Chrome extension is not connected in that profile, they connect it now (install the Claude extension in that profile and sign in with the same Claude account). Why: a store made under another login does not show in the profile Claude can see, and finding it later costs several round trips.
4. Read the Vercel team with `vercel whoami` and `vercel teams ls` and record the team.

## Where the work runs

If Decisions says "cloud session plus <computer>", set up the git route now, before the first key and before any code is copied (SKILL.md, "Where the work runs"):

1. On the person's computer, in the project folder: `git init -b main` if needed, the `.gitignore` below, then `gh repo create <name> --private --source . --remote origin --push`. If `gh` is missing or signed out, the person signs in (`gh auth login`); never sign in for them.
2. The person gives the Claude GitHub app access to the new repo (link: claude.ai/connect-github). Attach it to the session.
3. Check that the session on the computer may run `git push`, `git pull` and `vercel` commands. If its permission settings block them, ask once for those commands to be allowed in this folder.
4. After the Vercel project exists (below), connect it to the repo (project Settings, Git). Every push then gets a preview, and pushes to `main` deploy production.

## Before the first key

1. Make sure the project folder is a git repo on one working branch. If it is not a git repo, run `git init -b main`. When the person chose no commits, still make the repo so `.gitignore` protects the keys, and commit nothing.
2. Write `.gitignore` with `.env*`, `.vercel`, `node_modules`, `.next`. Check with `git check-ignore .env.local`.
3. Create an empty `.env.local`. All keys go here and into Vercel env, never into chat or a committed file.
4. Keys go into `.env.local` with `node scripts/set-key.mjs <projectDir> <NAME>` (the scripts folder comes from the plugin; before stage 3 run it from `<skill dir>/scripts`). The person presses the Copy button next to the key on the dashboard, then the script writes the clipboard into the file and prints the length only. Never ask the person to paste into `.env.local` in a text editor.

## Shopify

1. Find which case applies from the Decisions rows.

   **No store yet.** The person picks the kind of store:

   | Kind | Good for | Limits |
   |------|----------|--------|
   | Trial store (the person signs up at shopify.com) | A brand that will sell. This is the store that goes live. | Starts in private mode or with checkout off. Selling needs a payment provider. A plan takes effect at once, and the first charge comes when the trial ends. With no plan at the end of the trial the store is frozen until a paid plan is chosen. Shopify asks for the plan step before the storefront password can be removed. |
   | Dev store (made in the Dev Dashboard) | A practice run. Free. | Test orders only, no real transactions. Always password protected. It cannot be converted to a production store or transferred to a client. |
   | Client transfer store (only for someone with a Shopify Partner organization who builds for a client) | Building in the partner's organization, then handing the store to the client, who picks a plan. | While it is in the partner's organization: no real transactions, the password page cannot be removed, and custom and draft apps cannot be installed. The Admin app in step 3 waits until after the transfer. The starter runs without it (see "Admin API access. Optional" in `starter/core/.env.example`). |

   Recommend the trial store for a brand that will sell. Recommend a dev store only for a practice run. Why: a dev store can never go live, so the products, settings and keys must be made again on a real store.

   Right after the store exists, set its name and sender email in Settings > General (Chrome, the person approves). Why: a trial store starts as "My Store", and that name shows on checkout, the sign-in page and order emails.

   Then the person steps, each needed by a stage:
   - Load products. The person or their helper does it. At least a few active products before stage 3, so the home page shows them. All of them before stage 6.
   - Payments. A paid plan and a payment provider, before the stage 7 test order. On a trial store checkout stays off until both are set. Put this under "Waiting on the person" now, with the date it is needed by, not when stage 7 starts.
   - Shipping rates, before the stage 7 test order.
   - Markets. List every shipping country now. One market means checkout ships only there.

   Chrome can drive these forms. The person types passwords, card details and codes, and approves any cost.

   **Live store.** The Headless channel and the read-only Admin app go on the LIVE store itself, not on a copy. Why: they read the same products, and the theme and checkout stay as they are. The store owner (or staff the owner gave app permission) approves each install. Open the Dev Dashboard from the live store's own admin (step 3), so the app is made in the store's organization. A helper who is not the owner needs the App developer role from the owner first. If nobody knows who the owner is, the store's user settings name the owner (Chrome, screenshot first). Until the owner is reached, list it under "Waiting on the person".
2. Chrome: in Shopify admin, find the sales channels area, install the **Headless** channel, create a storefront. Read the public storefront access token off the page. Write it to `.env.local` (name in the starter's `.env.example`).
3. Admin API access (new Shopify rule: nobody can create a fixed `shpat_` token in the store admin any more). Use a Dev Dashboard app. Chrome: open the Dev Dashboard from the store's own admin (click the store name, then View Dev Dashboard; or Settings > Apps, then Develop apps), so the app is made in that store's organization. For a dev store, use the Dev Dashboard organization that holds the store (dev.shopify.com). Then Apps > Create app > Create app manually. Scopes: `read_products`, `read_inventory`; add `read_online_store_navigation` if redirects are exported (stage 8), `read_publications` for the stage 6 catalogue check, and `write_publications` only if the person opts in to the publish script. When stage 6 builds the catalogue (no products yet, or made-to-order products), also add `write_products`, `write_publications` and `write_files` (product images). When the site reads orders (an order or fulfilment page), add `read_orders`. Pick every scope the plan needs now: adding one later means releasing a new version and another install click from the person. Release a version, then install the app on the store. The install picker lists every store in the organization, the live store included: pick the right one, and read the store name off the screen before clicking. The store must be in the same organization as the app, or the token exchange fails. Get the Client ID and Client secret from the app's Settings page into `.env.local` as `SHOPIFY_ADMIN_CLIENT_ID` and `SHOPIFY_ADMIN_CLIENT_SECRET`. The client secret is hidden behind a reveal that asks for the person's passkey, and Chrome does not let the extension read it, so the person reveals it, presses Copy, and runs `node scripts/set-key.mjs <projectDir> SHOPIFY_ADMIN_CLIENT_SECRET`. The same for the Client ID and for `SHOPIFY_WEBHOOK_SECRET` (step 5). Tell them which tab it is in and keep that tab open until they are done. The server swaps them for a 24-hour token (`POST /admin/oauth/access_token`, `grant_type=client_credentials`). Only a store that already has a legacy custom app can use `SHOPIFY_ADMIN_API_TOKEN` instead.
4. The store domain goes in `.env.local` too (not secret, but keep them together). The API version is one constant in the starter (`SHOPIFY_API_VERSION`).
5. Webhook secret: webhooks created through the app's API are signed with the app's Client secret; webhooks made by hand in Settings > Notifications use the key shown there. Set `SHOPIFY_WEBHOOK_SECRET` to the one that matches (stage 7 creates them through the API, so the Client secret).
6. Free development stores keep a storefront password, and a trial store cannot remove its password until a plan is chosen. Shopify's hosted checkout redirects to `/password` until the browser has entered it. Tell the person; they enter it once in the browser they test with. Paid stores without a password are not affected.

## Vercel

1. Set `PREVIEW_PASSWORD` (a long random value written with `set-key.mjs --stdin` from `openssl rand -base64 24`) and `PREVIEW_USER` before anything is deployed. CLI: `vercel login` (person completes it), `vercel link` in the project folder, then for each key `vercel env add NAME --environment production` and again with `--environment preview` (pipe the value from `.env.local`; never type it on the command line in chat). See traps for the flags the current CLI demands.
2. Chrome: in the project's Settings, Deployment Protection, turn **Vercel Authentication** off. Why: the site has its own password for preview hosts; two password layers at once lock out webhooks and testers (see traps).
3. Chrome: in Firewall settings, add a bypass rule for the webhook paths listed in the starter README, so Shopify and any add-on webhooks can reach them. Add it before stage 7 so the first webhook test is meaningful.
4. CLI: `vercel deploy` once with the empty starter later in stage 3; domains are added in stage 9, not now. Expect the first deploy of a new project to become its production deployment even without `--prod` (it did in a real build), so its `*.vercel.app` address is the production one. That is safe only because the starter locks every `*.vercel.app` host with the preview password, which is why it must be set first. A changed environment value reaches production only at the next production deploy, so after changing `PREVIEW_PASSWORD` redeploy production too, or the production address keeps the old password.

## Test every key

Run `node scripts/check-keys.mjs <projectDir>` (from the plugin; stage 3 copies the `scripts/` folder into the project). It makes one real call per service and prints PASS, FAIL or MISSING per variable name without printing any value. Fix each failure before moving on. Run it again in stage 4 after each add-on's keys are added.

## Look-ups promised in the interview

For each Decisions row in LAUNCH.md whose choice says "check in stage 2", do the look-up, show the person the result, and write the answer back into that row with the date. A look-up that cannot run yet (no access) stays marked "check in stage 2" and goes under "Waiting on the person" with the reason.

| Fact | How | Needs |
|------|-----|-------|
| Product count, shipping countries, store owner name, customer accounts on or off, stored redirect count, dev store or not | `node <skill dir>/scripts/store-facts.mjs <projectDir>` | The core keys |
| Countries | The same script prints two lists: the shipping zones and the countries switched on in Markets. Report both. Name any country that is in one and not the other, and ask the person which is right. | The core keys |
| Installed apps | Chrome, the Apps page in the store's Settings. Screenshot first, then read the list. Sort each app into: email tool, search app, reviews, subscriptions, loyalty, other. | The person's signed-in browser |
| Tracking | Chrome, the Customer events section of the Shopify admin (app pixels and custom pixels). Tags pasted into theme code do not show there, so also read the live home page source for tag ids. Screenshot first. | The person's signed-in browser |
| Google visitors | Chrome, the Shopify admin Analytics > Reports, the report named "Sessions by referrer". | The person's signed-in browser |
| Search Console | Chrome, the property picker at search.google.com/search-console. Screenshot first. | The person's signed-in Google account |
| Vercel account | `vercel whoami` prints the signed-in username, or fails when nobody is signed in. | The Vercel CLI |
| DNS host and registrar | `dig NS <domain> +short` prints the nameservers (the DNS host). `whois <domain>` has a `Registrar:` line (where the domain is registered). They can be two different companies. | The domain name |
| Existing posts and pages | Open the live site's `/sitemap.xml`. Count the `<loc>` entries in the `sitemap_articles_*` files (posts) and the `sitemap_pages_*` files (pages). A password-protected store does not serve its sitemap. | The live site's address |

The Round 1b rule "required before switch day" applies to what you find: an email tool or a search app in the app list makes the matching add-on required, and so does a GA4 tag found in the tracking look-up (the analytics add-on, or its tags moved another way). `customerAccounts` REQUIRED or OPTIONAL says sign-in is switched on, not that shoppers use it: show the person and ask whether shoppers sign in to see past orders before you mark accounts required. Record the result in the Decisions row "Required before switch day". Reviews, subscriptions, loyalty and other apps each get a keep through its API, replace or drop decision, as in Round 1b.

Sales dates cannot be looked up. Ask the person again before stage 9.

## Checks

- `git status` shows no `.env` file staged. `git check-ignore .env.local` prints the path.
- `check-keys.mjs` passes for every service that is on.
- `vercel env ls` lists each name for production and preview.
- No Decisions row still says "check in stage 2", unless it is listed under "Waiting on the person".

## Done when

Every key passes one real test call.

## LAUNCH.md

Stage 2 = done. Under "Keys still missing" list any name still empty. Under "Waiting on the person" list approvals not given. Record the Headless channel storefront name and which Vercel project is linked (names only). Write each look-up answer into its Decisions row.
