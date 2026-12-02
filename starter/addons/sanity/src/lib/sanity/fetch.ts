import { SANITY_TAG } from './tag';

/* Every Sanity read goes through here. Plain fetch, no SDK.
   force-cache plus tags: the CMS request quota runs out fast on uncached fetches, so each answer is fetched once
   and kept until the publish webhook drops SANITY_TAG. The day is only a backstop for a missed webhook.
   Tags alone are not a cache setting: without `cache: 'force-cache'` Next 16 keeps nothing between requests. */
const PROJECT = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET;
const TOKEN = process.env.SANITY_READ_TOKEN; // only for a private dataset

export const isSanityConfigured = () => Boolean(PROJECT && DATASET);

export async function sanityFetch<T>(query: string, params: Record<string, string> = {}, tags: string[] = []): Promise<T | null> {
  if (!isSanityConfigured()) return null;
  const url = new URL(`https://${PROJECT}.apicdn.sanity.io/v2025-02-19/data/query/${DATASET}`);
  url.searchParams.set('query', query);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(`$${k}`, JSON.stringify(v));
  const res = await fetch(url, {
    headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {},
    cache: 'force-cache',
    next: { tags: [...tags, SANITY_TAG], revalidate: 86_400 },
  });
  if (!res.ok) throw new Error(`Sanity ${res.status}`);
  return (await res.json()).result as T;
}
