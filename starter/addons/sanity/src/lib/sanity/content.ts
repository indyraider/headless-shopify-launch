import { sanityFetch } from './fetch';
import type { Block } from '@/components/PortableText';

export interface Entry { _id: string; title: string; slug: string; description?: string; publishedAt?: string; body?: Block[] }

const FIELDS = `_id, title, "slug": slug.current, description, publishedAt, body`;

export const getPage = (slug: string) =>
  sanityFetch<Entry | null>(`*[_type == "page" && slug.current == $slug][0]{${FIELDS}}`, { slug });
export const getPost = (slug: string) =>
  sanityFetch<Entry | null>(`*[_type == "post" && slug.current == $slug][0]{${FIELDS}}`, { slug });
export const getPosts = async () =>
  (await sanityFetch<Entry[]>(`*[_type == "post" && defined(slug.current)] | order(publishedAt desc)[0...100]{_id, title, "slug": slug.current, description, publishedAt}`)) ?? [];
export const getPageSlugs = async () =>
  (await sanityFetch<{ slug: string }[]>(`*[_type == "page" && defined(slug.current)]{"slug": slug.current}`)) ?? [];
