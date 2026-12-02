# Add-on: sanity (CMS)

Pages and blog posts from Sanity, read over plain `fetch` (no SDK), cached with tags, refreshed by one publish webhook. A small Studio (the editing screen) lives in `studio/`. Pick this or `shopify-content`, not both (both replace `sitemap.ts`).

## Env vars

| Name | Where to find it |
|------|------------------|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project ID: `npx sanity projects list`, or manage.sanity.io > the project. Public. |
| `NEXT_PUBLIC_SANITY_DATASET` | Usually `production`. `npx sanity datasets list`. Public. |
| `SANITY_WEBHOOK_SECRET` | Make any long random string. You paste the same value into the webhook header below. Secret. |
| `SANITY_READ_TOKEN` | Optional. Only if the dataset is private (manage.sanity.io > API > Tokens, role Viewer). Secret. |

For the Studio (set when running it): `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET`.

## Shopify scopes

None.

## Files it adds

`src/lib/sanity/fetch.ts`, `tag.ts`, `content.ts`; `src/components/PortableText.tsx` (small renderer: paragraphs, h2, h3, quotes, lists, bold, italic, links); `src/app/pages/[slug]/page.tsx`; `src/app/blog/page.tsx`, `blog/[slug]/page.tsx`; `src/app/api/revalidate/sanity/route.ts`; `studio/` (its own `package.json`, schema for `page` and `post`).

## Core files it replaces

`src/app/sitemap.ts` (adds pages and posts). The webhook path is already listed in `src/lib/preview-exempt.ts`.

## Post-copy steps

1. Add `{ label: 'Blog', href: '/blog' }` to `SITE.nav` in `src/lib/site.ts`.
2. `cd studio && npm install`. Then `SANITY_STUDIO_PROJECT_ID=<id> npx sanity dev` to edit locally, or `npx sanity deploy` to host the Studio.
3. `npx sanity cors add <preview url> --credentials` and the same for the live domain (the Studio needs it).
4. Create the webhook in Sanity > API > Webhooks: URL `https://<site>/api/revalidate/sanity`, trigger Create/Update/Delete, filter `_type in ["page", "post"]`, projection `{"content": true}`, HTTP header `sanity-webhook-secret` = `SANITY_WEBHOOK_SECRET`. A new content type must be added to this filter, or it waits a day.
5. Sanity datasets are public-readable: never put anything private in a document. Only drafts are private.
6. Draft preview inside the Studio is not included.
7. Security headers: this code reads Sanity only on the server (`<project>.apicdn.sanity.io`), so the browser loads nothing from Sanity and the report-only policy in `next.config.ts` needs no change. It also renders no Sanity pictures. If you add some later, add the picture host to `img-src` there and to `images.remotePatterns`, then check the console on a post.

## End-to-end test

In the Studio publish a post titled "Test post" with a slug. Within a minute `/blog` lists it and `/blog/<slug>` shows it (add `?x=1` to dodge your browser cache). Edit the title, publish: the page changes. Unpublish: `/blog/<slug>` returns 404. In Sanity's webhook log each publish shows a 200. A wrong secret must show a 401: test that once.
