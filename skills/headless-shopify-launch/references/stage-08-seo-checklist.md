# Stage 8: Launch SEO checklist

**Inputs:** stage 7 done. For an existing store with traffic: the baseline from two weeks ago and the redirect export. Read `seo-launch-checklist.md` in full, and the Launch section of `traps.md`.

**Who:** Claude runs every check it can with scripts or Chrome. The person signs off exceptions and does the dashboard steps Claude cannot (Search Console ownership).

## Steps

1. Existing store with traffic: if no baseline exists yet, take it now with a fixed method (same tool, same keywords, same date range) and tell the person the comparison will be weaker than with two weeks of data. Write the method into LAUNCH.md so later runs repeat it.
2. Export the old store's stored redirects with `node scripts/export-redirects.mjs <projectDir>` (dry run first, then `--write`; needs the `read_online_store_navigation` scope). Build the old-URL list from the old sitemap, the stored redirects and Search Console's top pages.
3. Run `node scripts/check-old-urls.mjs <urlsFile|sitemapUrl> <previewUrl>` (set `PREVIEW_USER` and `PREVIEW_PASSWORD` in the environment first). Every old URL must land on a 200 page in one hop, or on a deliberate 410. Fix mismatches in the redirect map and rerun until clean.
4. Work through each checklist group in `seo-launch-checklist.md`. Record pass or fail with the evidence (command output, a screenshot, a URL).
5. For each failure: fix it, or ask the person to sign off an exception with a reason. Write the exception in LAUNCH.md under "SEO exceptions signed off".
6. Test every form's real send path and the sign-in callback on the live domain's setting (the host will not resolve until switch day, so check the setting exists).
7. Ask the person once about AI training crawlers (AskUserQuestion, [choice], recommended first): "Allow AI companies to train on your pages" (recommended for a store: product pages are public sales pages, and an assistant can only suggest what it has read) or "Block training crawlers" (your pages stay out of future model training where the crawler obeys robots.txt; AI search and Google stay unaffected, because those use separate crawlers). A robots rule is a request, not a lock. Set `SITE.aiTraining` in `src/lib/site.ts` to `'allow'` or `'block'` and record the answer in the LAUNCH.md Decisions row "AI training crawlers".
8. Run the Accessibility, Speed and Security headers sections of `seo-launch-checklist.md` on the preview. Fix each failure and rerun it, or record it as an exception (step 5). The speed run needs the preview password: use the command in that section, which never prints it.
9. Show the person a table: item, result, evidence. Ask for go or no-go.

## Checks

- The checklist has zero unexplained failures, accessibility, speed and security headers included.
- `NEXT_PUBLIC_ALLOW_INDEXING` is still `false` (it flips on switch day, not now).

## Done when

All items pass, or each exception is signed off in LAUNCH.md.

## LAUNCH.md

Stage 8 = done. Paste the pass/fail table summary, the exceptions, and the date of the last old-URL run.
