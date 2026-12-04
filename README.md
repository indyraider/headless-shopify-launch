# headless-shopify-launch

A Claude Code plugin with one skill. It takes you from "I want a headless Shopify store" to a launched site, one stage at a time. Progress is saved in a file called LAUNCH.md, so any later session picks up where the last one stopped.

## Who it is for

A store owner or developer who works in Claude Code and is ready to run commands and approve dashboard clicks. It is not a no-code tool and not a theme, and it does not cover Shopify Hydrogen or other frameworks.

## What it does

Ten stages. Each one ends when its check passes.

1. Interview. You approve the plan written in LAUNCH.md.
2. Accounts and keys. Every key passes one real test call.
3. Starter code. The store runs on your computer, and tests and typecheck pass.
4. Add-ons. Each add-on you pick is tested end to end. Picking none is fine, unless your live store already uses that tool (an email tool, customer accounts or a search app): then its add-on is needed before switch day.
5. Look and feel. You approve home, collection, product, cart and any add-on screens from mocked options.
6. Catalogue. Every active product shows, and the Headless channel counts match.
7. Preview site. A test order completes on the preview link.
8. SEO checklist. Every item passes, or you sign off each exception. The accessibility and speed checks join the SEO items.
9. Switch day. The live domain serves the new site and old URLs redirect.
10. After launch. Two weeks of checks on the 404 log and search visits.

## What is in the box

- A starter store: Next.js, the Shopify Storefront API, Shopify's hosted checkout, deployed on Vercel.
- Built into the starter: an optional switch to open the shop on its production vercel.app address before it has a domain (`LIVE_ON_VERCEL_APP`), share cards (Open Graph and Twitter tags) on every page type, security headers with a report-only content policy, a setting that tells AI training crawlers to stay out (search and assistant fetchers stay allowed), a fuller `llms.txt`, and an `AGENTS.md` of project rules with a `CLAUDE.md` that imports it.
- Six add-ons, each opt-in:
  - Sanity: blog posts and pages edited in a separate editing screen.
  - Shopify content: pages and blog posts written in Shopify admin. Pick this or Sanity, not both.
  - Customer accounts: sign-in with Shopify's passwordless Customer Account API, an account page, sign-out.
  - Search: typo-tolerant product search from Typesense Cloud.
  - Klaviyo: an email sign-up form that checks the profile was saved.
  - Analytics: Google Analytics 4 page views on the live domain only.
- Scripts: `copy-starter.mjs` copies the starter into your project. `check-keys.mjs` tests each key with one real call. `store-facts.mjs` reads facts about your store. `export-redirects.mjs` exports old-URL redirects. `check-old-urls.mjs` checks old URLs against the new site. `publish-to-headless.mjs` finds active products missing from the Headless channel. `set-key.mjs` writes one key from the clipboard into `.env.local` without showing it.
- A launch checklist, used as the gate before switch day. It covers SEO, accessibility, speed and security headers.
- A quarterly upkeep routine for after launch: the Shopify API version, packages, Next.js and each add-on's pinned version.
- A list of traps from real headless builds, read by stage.
- A fast-track order for launches less than 3 days away, and a git-based setup for when Claude works in the cloud and the app lives on your computer.

## Install

In Claude Code:

```
/plugin marketplace add indyraider/headless-shopify-launch
/plugin install headless-shopify-launch@headless-shopify-launch
```

Or clone this repo and run `claude --plugin-dir <path to a clone of this repo>`.

## Start

Open an empty project folder and say "start a headless Shopify store". To continue later, open the same folder and say "continue my store launch".

## What you need

- Claude Code.
- Node 22.18 or newer (the starter's `engines` setting).
- A Shopify store, or willingness to make one with the skill.
- A Vercel account.
- Claude in Chrome for the dashboard steps. The skill uses command-line tools first and the browser for the rest.

## How it keeps you safe

- Keys go from the page into `.env.local` and Vercel. They never go into chat or git.
- It asks before anything that costs money, deletes something or changes what the public sees.
- It never types a password or a 2-step code. You do that.
- The starter is copied with a script that leaves out key files and `node_modules`.

## Working rules it suggests

You can switch each one off in the interview.

- Mock 2 to 3 options before any new visual decision.
- Take screenshots at 1440 px and 390 px wide before a layout is called done.
- No native browser controls such as select boxes or alert dialogs.

## Status and limits

The core starter and the customer accounts add-on (sign-in and sign-out) have run against a real Shopify development store. The Sanity, Shopify content, search and Klaviyo add-ons have not run against a live service yet. The analytics add-on has not run against a live Google Analytics property yet. No full test order has been placed with the starter yet, and the orders list on the account page is untested.

Shopify, Vercel and Klaviyo change their dashboards and APIs. The skill tells Claude to take a screenshot before each click and to check an API call against the live schema before first use.

Version 0.1.0.

## Licence

MIT. See [LICENSE](LICENSE).
