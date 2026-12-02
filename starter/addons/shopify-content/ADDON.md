# Add-on: shopify-content (CMS)

Online Store pages and blog articles, written in Shopify admin and read through the Storefront API. Same URLs as a Shopify theme: `/pages/<handle>` and `/blogs/<blog>/<handle>`, so a store moving to headless needs no redirects for them. Pick this or `sanity`, not both (both replace `sitemap.ts`). The Online Store sales channel must stay installed so Content > Pages and Blog posts exist; the store does not need a published theme for this.

## Env vars

None new.

## Shopify scopes

Storefront token permission `unauthenticated_read_content`: Headless channel > your storefront > Manage > Storefront API permissions > tick "Read content". No Admin scope.

## Files it adds

`src/lib/shopify/content.ts`; `src/app/pages/[slug]/page.tsx`; `src/app/blogs/[blog]/page.tsx`, `blogs/[blog]/[slug]/page.tsx`.

## Core files it replaces

`src/app/sitemap.ts` (adds pages and articles). Shopify has no webhook topics for pages or blog posts, so content refreshes on a timer (see below).

## Post-copy steps

1. In `content.ts` set `BLOG_HANDLES` to the store's blog handles (default `news`).
2. Add nav links in `src/lib/site.ts` (for example `/blogs/news`).
3. Refresh: Shopify sends no webhook for pages or blog posts. Edits show within one hour (the cache lifetime in `shopifyFetch` and `revalidate = 3600` on each page), or at once after a redeploy. To change the interval, edit both numbers.
4. Security headers: article pictures come from Shopify's own host, which the report-only policy in `next.config.ts` already allows. Staff-written HTML can point at other hosts (an embedded video, a picture): check the console on a post, and add each host it reports.
5. Page and article bodies are HTML written by store staff and are rendered as is. Do not give untrusted people edit access to them.

## End-to-end test

In Shopify admin publish a page "Test page" and a blog post. `/pages/test-page` and `/blogs/news/<handle>` show them and `/blogs/news` lists the post. Edit and save: the site shows the change within an hour, or after a redeploy (there is no webhook for pages or posts). Unpublish: the URL returns 404.
