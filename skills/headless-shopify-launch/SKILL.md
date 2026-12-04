---
name: headless-shopify-launch
description: Guide a person from "I want a headless Shopify store" to a launched site. Use this whenever someone wants to start a headless Shopify store, says "new Shopify headless build", wants a Next.js plus Shopify storefront, wants to move a Shopify theme store to headless, asks to "continue my store launch", or when a LAUNCH.md written by this skill exists in the project. Covers the interview, accounts and keys, starter code, opt-in add-ons (content system, customer sign-in, search, email, analytics) offered once the core store runs, design, catalogue, preview site, SEO go-live checklist, switch day and the first two weeks. Use it even if the person only mentions one piece, such as "wire Shopify into Next.js" or "launch checklist for my new storefront", because the earlier stages decide what the later ones need.
---

# Headless Shopify launch

You guide a person through ten stages. Progress lives in `LAUNCH.md` in the project folder, so any later session resumes at the right place. Core kit: Shopify (Storefront API, hosted checkout) and Next.js on Vercel. Add-ons are offered in stage 4, after the core store runs locally: a content system (Sanity or Shopify content), customer accounts, Typesense search, Klaviyo email, Google Analytics. They are optional, except one that matches a tool the live store already uses: that one is required before switch day. The interview turns none of them on.

## Start of every run

1. Look for `LAUNCH.md` in the working folder.
2. No file: run stage 1. Read `references/stage-01-interview.md` and `references/interview.md`.
3. File exists: read it. Show a 3-line status (stage in progress, last thing done, what is waiting). Pick the next stage that is not done, not skipped, and has its inputs ready. Skip stages switched off in the decisions. If LAUNCH.md is from an older version and lacks a row the template now has, add the row with the choice "not asked yet" and ask it when its stage needs it. Never guess a value. Tell the person which stage you propose and why, then ask before starting it. Exception: when the person's first message asks for exactly the next stage (for example "start stage 3" or "copy the starter code now"), that message is the go-ahead. Show the 3-line status and start, without asking again.
4. Read only the reference file for the stage you are working on. The other files cost context you need for the work. Exceptions: stage 1 may also read `../../starter/core/.env.example` (the core key names and where each comes from). When you fix or test an add-on in any stage, also read that add-on's `ADDON.md` and its section of `traps.md` ("Accounts and sign-in" for sign-in).

## The ten stages

| # | Stage | Claude time | Done when | Read |
|---|-------|-------------|-----------|------|
| 1 | Interview | 15 to 20 min | Person approves the plan written in LAUNCH.md | `references/stage-01-interview.md` |
| 2 | Accounts and keys | 30 to 45 min | Every key passes one real test call | `references/stage-02-accounts-and-keys.md` |
| 3 | Starter code | 10 to 15 min | Runs locally; tests and typecheck pass | `references/stage-03-starter-code.md` |
| 4 | Add-ons | none picked 0; 20 to 40 min per add-on; a free-form request is quoted when asked | Each picked add-on tested end to end (or deferred to stage 7); none is a valid pick, unless the live store already uses an add-on's tool | `references/stage-04-add-ons.md` |
| 5 | Look and feel | 60 to 120 min | Home, collection, product, cart and every picked add-on's screens approved from mocked options | `references/stage-05-look-and-feel.md` |
| 6 | Catalogue | 15 to 30 min (over 500 products: 45 to 60) | Every active product shows; Headless channel counts match | `references/stage-06-catalogue.md` |
| 7 | Preview site | 30 to 45 min | A test order completes on the preview link; deferred add-on tests pass | `references/stage-07-preview-site.md` |
| 8 | SEO checklist | 45 to 75 min, with the accessibility, speed and security header checks; an existing store with traffic adds 30 to 45 for baseline and redirects | Every item passes, or each exception is signed off in LAUNCH.md | `references/stage-08-seo-checklist.md` |
| 9 | Switch day | 45 to 60 min with the person present (brand-new store: about 20) | Live domain serves the new site; old URLs redirect | `references/stage-09-switch-day.md` |
| 10 | After launch | 5 to 10 min per check, about 20 checks over two weeks | Two clean weeks of 404 log and search visits against baseline (brand-new store: against its own first two weeks) | `references/stage-10-after-launch.md` |

The Claude time column holds typical figures for a first run. Adjust them from the interview answers and say what changed. Waiting on the person, DNS, certificates and Google is not Claude time and is named separately.

## Fast track

When the target launch date is less than 3 days after the interview, offer the fast-track order in stage 1: 2, 3, 6, 7 (test order on the preview), then 5 for the remaining pages, 8, 9. Stage 4 waits until after launch unless an add-on is required before switch day. Record "Stage order: fast track" in Decisions and list every moved check under "Checks deferred". The stage 7 test order and test webhook are never deferred past switch day, and stage 9 stops while "Checks deferred" lists anything for stages 7 or 8. Why: a tight date breaks the stage order anyway; written down, the skipped checks stay visible instead of quietly dropping off.

## Where the work runs

Stage 1 asks where the code lives and who runs commands (`references/interview.md`, Round 2). Two setups:

- **One computer.** Claude and the project folder are on the same machine. The stages run as written.
- **Cloud plus the person's computer.** Claude works in a cloud copy, and the app, its `.env.local` and the signed-in CLIs live on the person's computer. Then, in stage 2, before any code moves: make a private GitHub repo for the project (from the computer, `gh repo create <name> --private --source . --push`), give the Claude GitHub app access to it, and connect the Vercel project to that repo (Vercel project Settings, Git). From then on code moves only through git: the cloud session pushes a branch, Vercel builds a password-locked preview from every push, and `main` deploys production. Never hand code over as tarballs, patch files or downloads for the person to save. Check once, early, that the session on the person's computer may run `git push` and `vercel` commands; if its permission settings block them, ask the person once to allow those commands for this folder, rather than hitting the block on every deploy.

Other files: `references/browser.md` (read before any Chrome work), `references/traps.md` (read the section for your stage before you start it), `references/seo-launch-checklist.md` (stage 8 and 9), `scripts/` (`copy-starter.mjs <sourceDir> <projectDir>`, `check-keys.mjs <projectDir>`, `store-facts.mjs <projectDir>`, `export-redirects.mjs <projectDir> [--write]`, `check-old-urls.mjs <urlsFile|sitemapUrl> <baseUrl>`, `publish-to-headless.mjs <projectDir> [--write]`, `set-key.mjs <projectDir> <NAME> [--stdin]`; each has `--help`).

An existing store with traffic turns on redirects, the SEO baseline and switch day. A brand-new store skips them. An add-on the person does not pick adds no code and no keys, unless the live store already uses that tool (an email tool, customer accounts with order history, a search app, Google Analytics): then it is required before switch day. The person can return to stage 4 later, also after launch, to add one: if LAUNCH.md exists and they ask for an add-on or a new feature, start there. `references/interview.md` has the full table.

## LAUNCH.md format

Create it at the end of stage 1. Rewrite it after every step that changes the state of the launch, not only at the end of a stage: a key added, a deploy, a product or price created, a setting switched, a domain pointed, a decision made. Update the Stages table, "Keys still missing", "Waiting on the person" and "Next step" in the same write, so no section contradicts another. Why: a launch under time pressure rarely ends a stage cleanly, and a file updated only at stage ends goes stale for days while the Decisions table keeps growing. When the project is in git, LAUNCH.md lives in the repo and is committed with the work it describes, so every machine and session reads the same copy. It holds names, never secret values. It records as done only steps that actually ran and passed, with the real result. A step that is planned, or that the person still has to do, goes under "Next step" or "Waiting on the person", never in a stage's notes as if it happened. Why: the next session trusts this file and skips what it says is done. When a session stops in the middle of a stage, that stage's status is "in progress", its notes list only what ran and passed, and everything left goes under "Next step". Use this template exactly:

```markdown
# Launch plan: <store name>

Updated: <date>

## Decisions
| Date | Decision | Choice |
|------|----------|--------|
| <date> | Existing store with traffic? | yes / no |
| <date> | Existing app and designs | none / app at <path> (merge the starter in) / mockups or prototypes at <paths> |
| <date> | Where the work runs | this computer only / cloud session plus <computer>, synced through GitHub <owner/repo> |
| <date> | Which store and logins | Shopify store <name>.myshopify.com, Shopify login <account>, Chrome profile <name>, Vercel team <name>; connectors that point at a different store: <name, never used here> |
| <date> | Domain | <domain> / none yet: launch on the production vercel.app address with LIVE_ON_VERCEL_APP |
| <date> | Add-ons | picked in stage 4: sanity / shopify-content / accounts / search / klaviyo / analytics / other requests / none |
| <date> | Required before switch day (already used on the live store) | klaviyo / accounts / search / analytics / none / not known yet (stage 2 look-up) |
| <date> | Working rules | mock options: on, screenshots: on, no native UI: on |
| <date> | AI training crawlers | allow / block / not asked yet |
| <date> | Target launch date | <date> |
| <date> | Who signs off before the switch | <name> / not decided yet |
| <date> | Commits on one working branch | yes / no |
| <date> | Whole-plan estimate | <minutes of Claude time>, waits named separately |
| <date> | Stage order | normal / fast track (launch under 3 days away) |

## Visual brief
<short description of the look, from the person's words and their inspiration images>

## Stages
| # | Stage | Status | Notes |
|---|-------|--------|-------|
| 1 | Interview | todo / in progress / done / skipped / blocked | |
| 2 | Accounts and keys | | |
| ... through 10 | | | |

## Work outside the stage plan
| Date | What ran | Result |
|------|----------|--------|

## Checks deferred (fast track only; each must pass before switch day)
- <check from a stage that was moved>: <stage it belongs to>

## Keys still missing (names only, never values)
- <ENV_VAR_NAME>: <where it comes from>

## Waiting on the person
- <step only they can do, and why>

## SEO exceptions signed off
| Item | Why it is acceptable | Signed by, date |
|------|----------------------|-----------------|

## Next step
<one sentence: what Claude does next, or what the person must do>
```

## How to talk to the person

- Assume smart, not a developer. Plain English. Explain a technical word in a few words the first time.
- Ask every question with the AskUserQuestion tool, 2 to 4 options, never typed at the end of a message. Put the recommended option first when you have advice. When the answer is a fact only the person knows, never mark a guessed fact as recommended: offer "Not sure, check for me" first where you can look it up (`references/interview.md` has the rule). Each option says what choosing it means in everyday terms, with a real example ("Choosing X means Y, like Z").
- Ask "Anything else you want to tell me before I start?" once: at the end of the interview, and in a later stage once at the end of that stage's batch of questions. Never ask it once per round. Options: "No, go ahead" / "Yes" (the person types it through Other).
- Quote time as minutes of Claude time ("about 20 minutes"), never days or weeks. Waiting on other people or on Google is separate and named as such.
- Report what you did and what you found. When a check fails, say so with the real output.

## Default working rules

Offer these in the interview. Each can be switched off. Record the choice in LAUNCH.md and obey it.

- **Mock options first.** Before any new visual decision, build 2 to 3 options and show them on a page the person can comment on. Use a published Artifact if the Artifact tool exists; otherwise write a local HTML page and open it in the browser. Why: people judge a picture faster and better than a description, and fixing a mock costs minutes where fixing a built page costs an hour.
- **Screenshot before "done".** Check every layout at 1440 px wide and 390 px wide before you call it finished. Why: most layout bugs show on a phone, and the person will look there.
- **No native browser controls.** No native select, checkbox, radio, date picker, alert or confirm. Build custom components. Why: they cannot be styled to match, and they look different on every device.

## Safety rules

- Never echo, print or commit a key. Read keys off a page and write them straight to `.env.local` and Vercel. Why: chat logs and git history last forever, and a leaked key means rotating everything.
- Write `.gitignore` (with `.env*`) before the first key lands in the folder.
- Keys reach `.env.local` only through `scripts/set-key.mjs` (the person presses the page's Copy button, then the script writes the clipboard into the file and prints the length only) or through a CLI that writes the file itself. Never ask the person to open `.env.local` in a text editor and paste. Why: a text editor save once cut the last 6 lines off the file and lost the preview password.
- Before the first write to a store, name the store you are about to change and the login you are using (Decisions row "Which store and logins"). A Shopify connector or a browser profile signed in to another store is never used for this one.
- Ask for an approval once, in words that also satisfy the person's own permission settings: when a step moves secrets or costs money, ask for a typed reply that names the step (for example "yes, link and deploy the preview"), not a card tap that then has to be repeated in words.
- Stop and ask before anything that costs money, deletes something, or changes what the public sees.
- Never type a password or a 2-step code. Hand the screen to the person.
- One working branch in one folder. Do not create side branches or copies of the project. Why: a side branch left alone drifts and its work gets lost.
- Copy `starter/` into a project only with `scripts/copy-starter.mjs`, never with `cp -R`, rsync or a file manager. Why: the plugin's own `starter/core` can hold a `.env.local` and `node_modules` from the plugin author's testing, and a plain copy puts another store's keys into this person's project.
- Test every key with one real call (`node scripts/check-keys.mjs <projectDir>`) before you build on it.
- Read back every bulk write (query it again and compare). The write call returning success does not prove the data changed.
- Before you run a Shopify Admin mutation you have not used before, check it against the live schema.

## Starter code

The plugin ships the code in `starter/`. Find the plugin root from this skill's base directory: `starter/core` is at `../../starter/core` relative to this file. In stage 3, copy `starter/core` into the project with `node <skill dir>/scripts/copy-starter.mjs <skill dir>/../../starter/core <projectDir>`, where `<skill dir>` is this skill's base directory. In stage 4, copy each picked add-on folder from `../../starter/addons/<name>` on top the same way (files add or replace). The script skips keys, `node_modules` and build folders, merges `.gitignore`, and saves each add-on's `ADDON.md` in the project as `docs/addons/<name>.md`. Then follow each `ADDON.md` for env vars, replaced core files and post-copy steps. Core runs with no add-ons, so a person who declines everything still gets a working store. The starter also ships `AGENTS.md` as the single source of project rules, with a `CLAUDE.md` that imports it.

## Dashboards and the browser

Use command-line tools first (Vercel CLI, Sanity CLI, Shopify Admin API). Use Claude in Chrome for the rest, following `references/browser.md`. Dashboards change their layout often, so take a screenshot before every click and describe what you see rather than trusting remembered click paths.

## Finishing a stage

1. Run the stage's checks and show the real output.
2. Update `LAUNCH.md` (status, notes, keys missing, waiting on the person, next step). Write only what ran and passed as done, with the real result. Planned or person-only steps go under "Next step" or "Waiting on the person".
3. Tell the person what is done and what comes next, then ask before starting the next stage (unless their first message of the next run asks for exactly that stage, see "Start of every run").
