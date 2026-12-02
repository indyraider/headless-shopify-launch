import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isEmail, subscribeJobBody } from './klaviyo.ts';

test('isEmail accepts addresses and rejects junk', () => {
  assert.equal(isEmail('a@b.co'), true);
  for (const bad of ['', 'a@b', 'a b@c.com', '@c.com', 42, null, 'a@b.c', `${'x'.repeat(250)}@b.com`]) assert.equal(isEmail(bad), false, String(bad));
});

test('subscribe job targets the list and carries email consent', () => {
  const b = subscribeJobBody('LIST1', 'PROF1').data;
  assert.equal(b.relationships.list.data.id, 'LIST1');
  assert.equal(b.attributes.profiles.data[0].id, 'PROF1');
  assert.equal(b.attributes.profiles.data[0].attributes.subscriptions.email.marketing.consent, 'SUBSCRIBED');
});
