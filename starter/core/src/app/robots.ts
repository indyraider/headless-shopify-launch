import type { MetadataRoute } from 'next';
import { isIndexable, robotsFor, siteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return robotsFor(isIndexable(), siteUrl(), SITE.aiTraining);
}
