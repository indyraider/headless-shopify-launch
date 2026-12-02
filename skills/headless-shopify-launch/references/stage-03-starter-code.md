# Stage 3: Starter code

**Inputs:** stage 2 done (core keys in `.env.local`). The plugin's `starter/` folder. If the folder has no `.git`, the steps under "Before the first key" in stage 2 did not run. Run them first.

**Who:** Claude. The person only watches the first local run.

## Steps

1. Resolve the plugin root from the skill's base directory (the folder two levels above `SKILL.md`). Copy `starter/core` into the project folder with the script: `node <skill dir>/scripts/copy-starter.mjs <skill dir>/../../starter/core <projectDir>`, where `<skill dir>` is the folder that holds `SKILL.md`. It keeps the project's `.env.local`, merges `.gitignore` and prints the files it skipped. Never copy with `cp -R`, rsync or a file manager. Why: the plugin's own `starter/core` can hold a `.env.local` and `node_modules` from the plugin author's testing, and a plain copy would put another store's keys into this person's project.
2. Read what the script printed. The starter ships `AGENTS.md` (the project rules) and a `CLAUDE.md` that holds only the line `@AGENTS.md`. The script never replaces the person's own copies and lists a kept one under "Skipped". If the person's own `CLAUDE.md` was kept, add the line `@AGENTS.md` at its top. Claude Code reads `AGENTS.md` only when no `CLAUDE.md` exists, so the import is what makes it read both. If the person's own `AGENTS.md` was kept, add the starter's sections under theirs (the starter's copy is in `<skill dir>/../../starter/core/AGENTS.md`) and show the person the result.
3. Core only. Add-ons come in stage 4, after the person sees the core store running.
4. Run `npm install`.
5. Check nothing already serves the dev port (`lsof -tiTCP:3100 -sTCP:LISTEN`), then run `npm run dev -- -p 3100`. If the port is in use, ask the person (it may be another project of theirs), take the next free port and record it in LAUNCH.md. Pin that one port for the whole project, and write it into `AGENTS.md` under Commands. Why: a second server on another port confuses cookies, sign-in callbacks and the person's bookmarks.
6. Open the local site at `http://127.0.0.1:3100`, not `localhost` (see traps, "Stage 3: Starter code": stale `localhost` cookies break Add to cart). Confirm the home page lists products from the store.
7. Run `npm test` and the typecheck (`npx tsc --noEmit`). Show the real output. Fix failures before going on.
8. Copy the plugin's whole `scripts/` folder (with its `lib/`) into the project's `scripts/` folder: `node <skill dir>/scripts/copy-starter.mjs <skill dir>/scripts <projectDir>/scripts`. The folder holds `copy-starter.mjs`, `check-keys.mjs`, `store-facts.mjs`, `export-redirects.mjs`, `check-old-urls.mjs`, `publish-to-headless.mjs`, `scripts.test.mjs` and `lib/`.
9. Make the first commit on the one working branch (only if the person agreed to commits; otherwise leave files uncommitted and say so).

## Checks

- Home, a collection, a product and the cart render with real data.
- Add to cart works and the checkout button lands on Shopify's hosted checkout.
- Tests and typecheck pass.
- If the local site asks for a password, that is the preview password; log in once and then use the plain URL (credentials inside a URL break in-page requests).

## Done when

The site runs locally with real products and tests plus typecheck pass.

## LAUNCH.md

Stage 3 = done. Note the dev port. Next step = stage 4: add-ons (the person picks any, or none). If the person wants no add-ons, say so and go to stage 5.
