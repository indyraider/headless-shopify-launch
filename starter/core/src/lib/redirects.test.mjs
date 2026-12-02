import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRedirectMap, lookupRedirect } from './redirects.ts';
import rules from './redirects.json' with { type: 'json' };

test('ships an empty list', () => {
  assert.deepEqual(rules, []);
});

test('lookup is case and trailing-slash insensitive, one hop', () => {
  const map = buildRedirectMap([
    { from: '/Old/', to: '/new' },
    { from: '/new', to: '/newer' },
    { from: '/same', to: '/same' },
    { from: '', to: '/x' },
    { from: '/missing-to' },
  ]);
  assert.equal(lookupRedirect(map, '/old'), '/new');
  assert.equal(lookupRedirect(map, '/OLD/'), '/new');
  assert.equal(lookupRedirect(map, '/new'), '/newer');
  assert.equal(lookupRedirect(map, '/same'), null, 'self-redirect ignored');
  assert.equal(lookupRedirect(map, '/nope'), null);
  assert.equal(lookupRedirect(map, '/missing-to'), null);
});
