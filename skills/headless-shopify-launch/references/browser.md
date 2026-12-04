# Claude in Chrome rules

Claude in Chrome (tools named `mcp__claude-in-chrome__*`) drives the person's own signed-in Chrome. Use it only where no command-line tool or API does the job.

## Rules

1. Load every Chrome tool in ONE ToolSearch call (a comma-separated `select:` list: tabs_context_mcp, tabs_create_mcp, tabs_close_mcp, navigate, computer, read_page, get_page_text, find, form_input, javascript_tool, read_console_messages, read_network_requests). Separate calls waste round-trips.
2. Call `tabs_context_mcp` first. If more than one browser or Chrome profile is connected, list them and pick the one signed in to the store named in LAUNCH.md ("Which store and logins"). If none is, ask the person to connect the extension in that profile; do not work in another one. Open a new tab for your work; never reuse a tab the person is using.
3. Take a screenshot before each click. Dashboards move; describe what you see, then click. Never click from remembered paths.
4. Never trigger a page that raises a JavaScript alert, confirm or prompt. It freezes the extension. Avoid the delete buttons that open those and ask the person to click them.
5. After 2 to 3 failed attempts at the same step, stop and ask the person. Do not loop.
6. Passwords, passkeys and 2-step codes: hand the screen to the person and wait. Never close the tab that is waiting for them. Never type them, never ask for them in chat.
7. Keys: a public key that shows as plain text (the Storefront token) can be read off the page with `get_page_text` or `read_page` and written straight to `.env.local` with `set-key.mjs --stdin`. A secret behind a reveal button or a passkey (the Dev Dashboard client secret, most "secret" fields) is not readable by the extension: open the page, tell the person the tab name, and have them press Copy and run `node scripts/set-key.mjs <projectDir> <NAME>`. Never print the value in chat or in a tool result you show. Confirm with the key's length only.
8. Stop and ask before anything that costs money, deletes data, or changes what the public sees.
9. The extension may need a minimum window width; if the page looks cramped or missing elements, resize the window.
10. After mobile-width checks, restore the window to its normal size.

## Per service

Stage 4 uses the Sanity, Typesense Cloud and Klaviyo rows, and the Customer Account API row under Shopify.

| Service | Chrome does | The CLI or API does instead | The person does |
|---------|-------------|-----------------------------|-----------------|
| Shopify | Install the Headless channel, read storefront token, set Customer Account API URIs, domain primary, read Admin token if the flow needs the dashboard | Admin GraphQL API for products, collections, webhooks, menus, markets | Create the store, sign in, approve app installs, choose the plan |
| Vercel | Turn off Vercel Authentication, firewall bypass rules, check the domain screen | `vercel link`, `env add`, `deploy`, `domains`, `logs` | Sign in, approve plan upgrades |
| Sanity | Read tokens from manage.sanity.io | `sanity init`, `projects`, `datasets`, `cors add` | Sign in |
| Typesense Cloud | Create cluster, read keys | Typesense API for collections and documents | Approve the cost, sign in |
| Klaviyo | Create private API key, read company ID | Klaviyo API for profiles, events | Sign in, build flows in the UI if wanted |
| DNS host (Cloudflare, GoDaddy, others) | Read current records, edit apex and www records | DNS lookups with `dig` to verify | Sign in; confirm each edit before saving |
| Google Search Console | Add the property, submit sitemaps, read Pages report | None needed | Verify ownership when asked, sign in |
| Bing Webmaster Tools | Submit sitemap | None | Sign in |
