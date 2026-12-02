/* The one place for the site's name and navigation. Add-ons and the look-and-feel
   stage replace or extend this file; nothing else hard-codes either. */
export const SITE = {
  name: 'My Store',
  description: 'An online store.',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Cart', href: '/cart' },
  ] as { label: string; href: string }[],
  /* Handle of the collection shown on the home page. Empty = first collection found. */
  featuredCollection: '',
  /* Path of a 1200 x 630 picture in `public/`, used for share cards when a page has no picture of its
     own (for example '/share.jpg'). Empty = no picture. Stage 5 sets it. */
  shareImage: '',
  /* 'block' = robots.txt tells the AI training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot) to stay out.
     AI search and assistant fetchers stay allowed. A robots rule is a request, not a lock. */
  aiTraining: 'allow' as 'allow' | 'block',
};
