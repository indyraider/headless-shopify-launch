import { shopifyFetch } from './client';
import { isShopifyConfigured } from '../env';

/* Cache tag for these reads. Shopify sends no webhook for pages or blog posts, so nothing drops it:
   the fetch cache (one hour, set in shopifyFetch) and each route's `revalidate = 3600` are what refresh content. */
const TAG_CONTENT = 'content';

/* Online Store pages and blog articles through the Storefront API. Needs the "Read content" permission on the
   storefront token (Headless channel > your storefront > Manage > Storefront API permissions: unauthenticated_read_content).
   Same URLs as a Shopify theme (/pages/<handle>, /blogs/<blog>/<handle>), so a store moving to headless needs no redirects for them. */

export interface ShopifyPage { id: string; handle: string; title: string; body: string; seo: { title: string | null; description: string | null } | null }
export interface ShopifyArticle {
  id: string; handle: string; title: string; excerpt: string | null; contentHtml: string; publishedAt: string;
  image: { url: string; altText: string | null; width: number; height: number } | null;
}

const PAGE = `id handle title body seo { title description }`;
const ARTICLE = `id handle title excerpt contentHtml publishedAt image { url altText width height }`;

export async function getPage(handle: string): Promise<ShopifyPage | null> {
  if (!isShopifyConfigured()) return null;
  const data = await shopifyFetch<{ page: ShopifyPage | null }>({
    query: `query($handle: String!) { page(handle: $handle) { ${PAGE} } }`, variables: { handle }, tags: [TAG_CONTENT],
  });
  return data.page;
}

export async function getPages(): Promise<{ handle: string }[]> {
  if (!isShopifyConfigured()) return [];
  const data = await shopifyFetch<{ pages: { nodes: { handle: string }[] } }>({
    query: `{ pages(first: 100) { nodes { handle } } }`, tags: [TAG_CONTENT],
  });
  return data.pages.nodes;
}

/* shortcut: newest 100 articles per blog. Past that, page with a cursor as getCollectionPage does. */
export async function getArticles(blog: string): Promise<{ title: string; articles: ShopifyArticle[] } | null> {
  if (!isShopifyConfigured()) return null;
  const data = await shopifyFetch<{ blog: { title: string; articles: { nodes: ShopifyArticle[] } } | null }>({
    query: `query($blog: String!) { blog(handle: $blog) { title articles(first: 100, sortKey: PUBLISHED_AT, reverse: true) { nodes { ${ARTICLE} } } } }`,
    variables: { blog }, tags: [TAG_CONTENT],
  });
  return data.blog ? { title: data.blog.title, articles: data.blog.articles.nodes } : null;
}

export async function getArticle(blog: string, handle: string): Promise<ShopifyArticle | null> {
  if (!isShopifyConfigured()) return null;
  const data = await shopifyFetch<{ blog: { articleByHandle: ShopifyArticle | null } | null }>({
    query: `query($blog: String!, $handle: String!) { blog(handle: $blog) { articleByHandle(handle: $handle) { ${ARTICLE} } } }`,
    variables: { blog, handle }, tags: [TAG_CONTENT],
  });
  return data.blog?.articleByHandle ?? null;
}

/* Blogs the sitemap should list. Edit if the store has more than the default "news" blog. */
export const BLOG_HANDLES = ['news'];
