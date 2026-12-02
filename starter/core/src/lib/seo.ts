/* Pure helpers (no next imports) so node --test can load them. */

export function isIndexable(env: Record<string, string | undefined> = process.env): boolean {
  return env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';
}

export function siteUrl(env: Record<string, string | undefined> = process.env): string {
  return (env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`;
}

/* Crawlers that collect pages for model training. Search and user-requested fetchers
   (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot,
   Perplexity-User) are not here: blocking them would keep the store out of AI answers. */
export const AI_TRAINING_BOTS = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'];

/* Indexing off: disallow everything. On: allow, keep per-visitor and API paths out.
   aiTraining 'block' adds a rule that tells the training crawlers to stay out. */
export function robotsFor(indexable: boolean, base: string = siteUrl(), aiTraining: 'allow' | 'block' = 'allow') {
  if (!indexable) return { rules: { userAgent: '*', disallow: '/' } };
  const rule = { userAgent: '*', allow: '/', disallow: ['/api/', '/cart', '/holding'] };
  return {
    rules: aiTraining === 'block' ? [rule, { userAgent: AI_TRAINING_BOTS, disallow: '/' }] : rule,
    sitemap: `${base}/sitemap.xml`,
  };
}

/* Share-card tags (Open Graph and Twitter) for one page. A page's openGraph replaces the
   layout's, so every page that sets it passes all its fields through here. Empty fields are left out. */
export function shareMeta({ siteName, title, description, path, image, type = 'website' }: {
  siteName: string; title: string; description?: string; path?: string; image?: string; type?: 'website' | 'article';
}) {
  const common = { title, ...(description ? { description } : {}), ...(image ? { images: [image] } : {}) };
  return {
    openGraph: { type, siteName, ...common, ...(path ? { url: path } : {}) },
    twitter: { card: image ? ('summary_large_image' as const) : ('summary' as const), ...common },
  };
}

/* The body of /llms.txt: the site's name and description, then its real pages. */
export function llmsTxtFor(name: string, description: string, links: { title: string; url: string }[]): string {
  return `# ${name}\n\n> ${description}\n\n${links.map((l) => `- [${l.title}](${l.url})`).join('\n')}\n`;
}
