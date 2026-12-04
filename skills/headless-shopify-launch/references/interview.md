# Interview question bank

Ask in rounds, max 4 questions per AskUserQuestion call. Every question has 2 to 4 options, each with its plain consequence. The person can always pick "Other". Ask "Anything else?" once, at the end of the interview (Round 6), never once per round. Record every answer in LAUNCH.md Decisions with the date.

If more than 4 questions remain in a round after you drop the ones already answered, ask them in two calls.

## Before you ask anything

Read the person's first message. List every fact it already gives: whether a store exists, how many products, what they sell, whether Google sends visitors, tools they name, dates. Open with ONE confirm question that repeats those facts back, with "Yes, all correct" (recommended) and "Fix something". Then skip every bank question those facts answer. Also skip a question an earlier answer already settles: no store yet means do not ask whose account owns the store. Why: asking a person what they just told you reads as not listening.

A brand with no store and no site skips these: Round 1 question 4 (Google visitors), Round 2 question 1 (whose account) and question 4 (Search Console). Record each as "no site yet" in Decisions.

## Two kinds of question

Each question below is tagged.

- **[choice]**: Claude has advice, like the working rules. Put the recommended option first.
- **[fact]**: the answer is a fact about the business that Claude cannot know, such as the DNS host, Search Console, the Vercel account, shipping countries, existing posts, theme apps or tracking. Where Claude can look it up, the first option, marked recommended, is "Not sure, check for me in stage 2" (name the stage where Claude can look it up). Where Claude cannot look it up (logo files, colours), the recommended option is the one that blocks nothing, such as "I will add them later". For a fact the person certainly knows and Claude cannot look up (what they sell, whether a store exists, who edits pages), mark no option as recommended; the order of the options carries no advice there. In every other fact question, never put an option that asserts a fact first. Why: a first option like "United States only" invites a wrong default, and a wrong fact about a live store costs sales.

## Round 1: Business

1. **[fact] What do you sell?** Options: physical products I ship / digital products or tickets / a mix / not sure yet. Consequence: digital items need a different delivery path (mention it, do not build it in this plugin). Free text goes through Other.
2. **[fact] How many products?** Not sure, check for me in stage 2 (recommended; I count them in your store) / Under 50 (fast to check by eye) / 50 to 500 (catalogue checks use counts and scripts) / Over 500 (bulk tools needed, plan extra minutes in stage 6).
3. **[fact] Do you already have a Shopify store?** Yes, live with customers / Yes, empty or test only / No, I need to create one. Consequence: "live" turns on the redirect and baseline work and Round 1b; "No" means you create a store together in stage 2.
4. **[fact] Does your current site get visitors from Google?** Not sure, check for me in stage 2 (recommended; I read Search Console once it is added) / Yes, it matters to sales / A little / No, new brand. Consequence: "Yes" means we measure before the switch and protect every old address so rankings do not drop.
5. **[fact] Is there already an app, website code, or designs for this shop?** Not sure, check for me now (recommended; I look in the project folder and any repo or folder you name) / Nothing yet / Yes, an app (give the path) / Yes, mockups, prototypes or a storyboard (give the links or paths). Consequence: an existing app means stage 3 merges the starter into it instead of copying it into an empty folder. Existing designs mean stage 5 builds those designs rather than mocking new ones. Open every design the person names before you finish the interview, and record the paths in Decisions ("Existing app and designs").
6. **[fact] Which countries do you ship to?** Not sure, check for me in stage 2 (recommended; for a new store we decide together then) / United States only / A list of countries / Everywhere. Consequence: this sets Shopify Markets in stage 2. A single market means checkout only ships there, so list every country.

## Round 1b: Existing store

Ask only when the store is live with customers. All four are [fact] questions.

1. **Which apps and tools does the current store rely on?** Not sure, check for me in stage 2 (recommended) / I will list them. Name these for the person: reviews, subscriptions, loyalty, wishlist, back-in-stock alerts, bundles, pop-ups, store locator, email tool, search app, customer accounts. Consequence: a headless site does not run theme apps, so each one gets a keep through its API, replace or drop decision, recorded in LAUNCH.md Decisions before switch day.
2. **Which tracking runs today?** Not sure, check for me in stage 2 (recommended) / I will list them. Name these for the person: GA4, Meta pixel, Google Ads, TikTok, other. Consequence: each tag is checked before and after the switch.
3. **When are your busiest sales weeks, and are any sales planned?** Not sure yet, ask me again before stage 9 (recommended; blocks nothing now) / I will tell you the dates / No sales planned. Consequence: switch day and the two weeks after it avoid them.
4. **Which of these does the live store use today: customer sign-in with past orders, a search app, an email tool?** Not sure, check for me in stage 2 (recommended; I read the store's settings and its app list) / I will tell you which / None of them. Consequence: each one in use makes the matching add-on required before switch day.

If the live store already uses an email tool such as Klaviyo, customer accounts with order history, or a search app, the matching starter add-on is required before switch day, not optional. A live store that runs GA4 today needs the analytics add-on (or its tags moved another way) before switch day. Record it in LAUNCH.md Decisions (row "Required before switch day"). The interview still installs nothing and creates no add-on keys. Stage 4 builds it.

## Round 2: Accounts

1. **[fact] Shopify: whose account owns the store?** (Skip when there is no store yet.) Not sure, check for me in stage 2 (recommended; the store's settings name the owner) / Me / A teammate or agency. Consequence: the owner must sign in and approve app installs in stage 2.
2. **[fact] Vercel (hosts the website): do you have an account?** Not sure, check for me in stage 2 (recommended; I check whether you are signed in) / Yes / No, create a free one with me (the free plan fits a preview; a live shop usually needs the paid plan, so ask before upgrading).
3. **[fact] Where is your domain registered, and who manages DNS (the address book that points your domain at a server)?** Not sure, check for me in stage 2 (recommended; I look up the domain's public records) / Cloudflare, GoDaddy, Namecheap or similar / Shopify itself / I have no domain yet. Consequence: a login in a dashboard is needed on switch day. With no domain, buying one is a person step before stage 9; nothing blocks until then. With no domain and a launch date before one can be bought, the shop can open on its production vercel.app address (`LIVE_ON_VERCEL_APP`, stage 9 "Launch without a domain") and move to the domain later.
4. **[fact] Where does the code live, and who runs commands on it?** Not sure, check for me (recommended; I see whether I am working on your computer or in the cloud) / On this computer, where Claude runs / Claude works in the cloud and the app is on my computer. Consequence: the second means stage 2 makes a private GitHub repo and connects Vercel to it before any code moves, so code never travels as downloads you save by hand (SKILL.md, "Where the work runs"). Record it in Decisions.
5. **[fact] Which logins and browser profile does this store use?** Not sure, check for me in stage 2 (recommended; I list the stores each tool is signed in to) / I will tell you. Name these for the person: the Shopify login that owns or will own the store, the Chrome profile signed in to it, the Vercel team. Consequence: a Shopify connector or browser profile signed in to a different store (another brand of theirs, a test store) is never used for this one. Stage 2 checks before the first write.
6. **[fact] Google Search Console: is your site added?** Not sure, check for me in stage 2 (recommended; I check the list of sites on your Google account) / Yes / No. Consequence: Search Console is where you submit the sitemap and watch for crawl errors. Adding takes about 5 minutes.

## Round 3: Content

These are plain facts about the business. No add-on is chosen here. Stage 4 uses the answers to recommend a content system.

1. **[fact] Who edits pages after launch?** Just me / A small team who do not code / A developer. Consequence: non-coders need a content system with a friendly editor. Stage 4 recommends one from this answer. No option is recommended.
2. **[choice] What pages beyond products do you need?** Blog / Landing pages / Lookbook or stories / Only the basics (about, contact, policies).
3. **[fact] Do you have existing blog posts or pages to bring over?** Not sure, check for me in stage 2 (recommended; I count them on your current site) / Yes, many / A few / No. Consequence: "many" adds a migration job if a content add-on is picked in stage 4.

## Round 4: Look

1. **[fact] Brand colours?** I will add them later (recommended; placeholder colours until then) / I have exact colours (give hex codes or a link) / I have a logo and you pick from it.
2. **[choice] Fonts?** Use a clean system font for now (recommended; nothing to license or upload) / I have licensed fonts (give files) / Help me choose.
3. **[fact] Logo files?** I will add them later (recommended; placeholder text logo until then) / Upload them / Link a folder.
4. **Sites you like (2 or 3 links) and images that capture the feel.** Options: Use my words for now (recommended; I draft the brief from what you said, you add images before stage 5) / Upload images in the chat / Link a folder (Google Drive, Dropbox or a local path). Look at every image yourself, then write a short visual brief into LAUNCH.md: mood, colour, type style, spacing, photography style, what to avoid. Show the brief and ask if it is right. If the person names sites or a feel but shares no images or folder yet, draft the brief from their words, label it "draft", and list "share inspiration images" under Waiting on the person. Stage 5 opens the images before it mocks anything.

## Round 5: Working rules

All four are [choice] questions. Ask for each one separately, recommended on.

1. **Mock 2 or 3 options before any new visual decision?** On (you see pictures and comment before I build; costs a few minutes per decision) / Off (I build my best guess directly).
2. **Screenshots at 1440 px and 390 px before calling a layout done?** On / Off.
3. **No native browser controls (select boxes, checkboxes, date pickers, pop-up alerts)?** On (custom ones that match your design) / Off (browser defaults, less work, looks different per device).
4. **Save the work as git commits on one working branch as we go?** On (recommended; every stage ends with a save point you can go back to) / Off (files stay uncommitted; you save them yourself).

## Round 6: Launch

1. **[fact] Target launch date?** As soon as it is ready (recommended; blocks nothing) / A date / No date yet. Consequence: a date lets me work backwards and flag stages at risk. When the person already gave a date, confirm it in the opening confirm question and do not ask again. A date less than 3 days away: offer the fast-track order (SKILL.md, "Fast track") as its own [choice] question, recommended on, and list under "Waiting on the person" every step only they can do with the date each is needed by: the paid Shopify plan and payment provider (needed for the test order), shipping rates, the domain.
2. **[fact] Who signs off before the switch?** Not decided yet, ask me again before stage 8 (recommended; blocks nothing now) / Me / Me and one other person / Someone else. Name them in LAUNCH.md.
3. **Anything else you want me to know?** Options: No, go ahead / Yes (the person types it through Other). This is the only "anything else" question in the interview.

## How answers change the plan

| Answer | Effect on the plan |
|--------|--------------------|
| Existing store with Google traffic | Stage 8 includes Baseline and Redirects; stage 9 is on; stage 10 compares against baseline; install a forwarding theme on the old store |
| Existing store, no traffic | Redirects on (cheap), baseline off |
| Existing store, live with customers | The plan names how the switch is undone: the old theme stays untouched in the theme library and stage 9 writes the undo steps before switch day |
| Brand-new store | Skip baseline, redirects, old-store forwarding and the old-store parts of stage 9; mark each `skipped` with the reason in LAUNCH.md. Stage 9 is just pointing the domain. With no old site there is no baseline: stage 10 compares the new site against its own first two weeks (real 404s per day falling to zero, Search Console pages indexed growing from week 1 to week 2, and no new crawl errors) |
| No store yet | Stage 2 starts by creating one with the person |
| Any answer about add-ons | None. The interview turns no add-on on. Stage 4 offers them after the core store runs |
| Live store uses an email tool, customer accounts or a search app | The matching add-on is required before switch day. Record it in Decisions; stage 4 shows it as already picked |
| Live store runs theme apps | Each app gets a keep through its API, replace or drop decision in Decisions before switch day; stage 9 stops on an undecided app |
| Live store runs tracking tags | Stage 9 snapshots them on the old site and checks them on the new site after the switch |
| Live store runs GA4 | The analytics add-on (or the tags moved another way) is required before switch day. Record it in Decisions; stage 4 shows it as already picked |
| Peak sales weeks or planned sales | Stage 9 picks a date outside them, with two calm weeks after it |
| Working rule off | Record it. Skip that behaviour for the whole project |
| Several countries | Stage 2 sets up Markets; stage 8 tests checkout from each region where possible |
| No store and no site | Skip the Google visitors, store owner and Search Console questions; record "no site yet" |
| A "check in stage 2" answer | Stage 2 runs the look-up and writes the answer back into its Decisions row |
| Over 500 products | Stage 6 adds scripted counts and read-backs; budget more minutes |
| Existing app | Stage 3 takes the "Merge into an existing app" path |
| Existing mockups, prototypes or storyboard | Stage 5 builds from them; the 2 to 3 new mocks apply only to screens they do not cover |
| Cloud session plus the person's computer | Stage 2 makes a private GitHub repo and connects Vercel Git before any code moves |
| A Shopify connector or browser profile signed in to another store | Record it in Decisions as never used for this store; stage 2 confirms the right store before the first write |
| No products yet, or made-to-order or personalised products | Stage 6 takes the "Build the catalogue" path |
| Launch date under 3 days away | Offer the fast track; list person-only steps with dates under "Waiting on the person" |
| No domain by launch day | Stage 9 takes "Launch without a domain" |
