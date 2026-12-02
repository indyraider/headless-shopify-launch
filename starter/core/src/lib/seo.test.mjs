import { test } from 'node:test';
import assert from 'node:assert/strict';
import { robotsFor, isIndexable, shareMeta, llmsTxtFor, AI_TRAINING_BOTS } from './seo.ts';

test('indexing off: disallow everything, no sitemap', () => {
  assert.deepEqual(robotsFor(false, 'https://x.com'), { rules: { userAgent: '*', disallow: '/' } });
});

test('indexing on: allow, keep api and cart out, list the sitemap', () => {
  const r = robotsFor(true, 'https://x.com');
  assert.equal(r.rules.allow, '/');
  assert.ok(r.rules.disallow.includes('/api/'));
  assert.equal(r.sitemap, 'https://x.com/sitemap.xml');
});

test('only the exact string "true" turns indexing on', () => {
  assert.equal(isIndexable({ NEXT_PUBLIC_ALLOW_INDEXING: 'true' }), true);
  for (const v of [undefined, '', 'false', 'TRUE', '1']) assert.equal(isIndexable({ NEXT_PUBLIC_ALLOW_INDEXING: v }), false);
});

test('ai training block adds a rule for the training crawlers; allow and noindex do not', () => {
  const r = robotsFor(true, 'https://x.com', 'block');
  assert.equal(r.rules.length, 2);
  assert.deepEqual(r.rules[1], { userAgent: AI_TRAINING_BOTS, disallow: '/' });
  assert.ok(!Array.isArray(robotsFor(true, 'https://x.com', 'allow').rules));
  assert.deepEqual(robotsFor(false, 'https://x.com', 'block'), { rules: { userAgent: '*', disallow: '/' } });
});

test('shareMeta: large card with an image, plain card without, empty fields left out', () => {
  const a = shareMeta({ siteName: 'S', title: 'T', description: 'D', path: '/p', image: '/i.jpg' });
  assert.deepEqual(a.openGraph, { type: 'website', siteName: 'S', title: 'T', description: 'D', images: ['/i.jpg'], url: '/p' });
  assert.deepEqual(a.twitter, { card: 'summary_large_image', title: 'T', description: 'D', images: ['/i.jpg'] });
  const b = shareMeta({ siteName: 'S', title: 'T', type: 'article' });
  assert.deepEqual(b.openGraph, { type: 'article', siteName: 'S', title: 'T' });
  assert.deepEqual(b.twitter, { card: 'summary', title: 'T' });
});

test('llmsTxtFor: name, description, then one line per link', () => {
  const t = llmsTxtFor('S', 'D', [{ title: 'Home', url: 'https://x.com/' }, { title: 'Hats', url: 'https://x.com/collections/hats' }]);
  assert.equal(t, '# S\n\n> D\n\n- [Home](https://x.com/)\n- [Hats](https://x.com/collections/hats)\n');
});
