import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decideGate } from './gate.ts';

const basic = (u, p) => `Basic ${btoa(`${u}:${p}`)}`;
const base = {
  host: 'preview.vercel.app',
  pathname: '/',
  siteUrl: 'https://www.example.com',
  previewPassword: 'secret',
  teamParam: null,
  authorization: null,
};
const type = (o) => decideGate({ ...base, ...o }).type;

test('live host is open even with a password set', () => {
  assert.equal(type({ host: 'www.example.com' }), 'next');
  assert.equal(type({ host: 'example.com' }), 'next');
});

test('preview host is gated; right credentials pass', () => {
  assert.equal(type({}), 'challenge');
  assert.equal(type({ authorization: basic('preview', 'wrong') }), 'challenge');
  assert.equal(type({ authorization: basic('preview', 'secret') }), 'next');
  assert.equal(type({ previewUser: 'me', authorization: basic('me', 'secret') }), 'next');
  assert.equal(type({ authorization: basic('preview', 'se:cret') }), 'challenge');
});

test('a vercel.app host is never public, even if it is the site url', () => {
  assert.equal(type({ siteUrl: 'https://preview.vercel.app' }), 'challenge');
});

test('LIVE_ON_VERCEL_APP opens only the exact site host', () => {
  const live = { siteUrl: 'https://shop.vercel.app', host: 'shop.vercel.app', liveOnVercelApp: true };
  assert.equal(type({ ...live }), 'next');
  assert.equal(type({ ...live, liveOnVercelApp: false }), 'challenge');
  assert.equal(type({ ...live, host: 'shop-git-abc-team.vercel.app' }), 'challenge');
  assert.equal(type({ ...live, host: 'other.vercel.app', previewPassword: undefined }), 'closed');
});

test('no password on *.vercel.app fails closed; elsewhere it stays open', () => {
  assert.equal(type({ previewPassword: undefined }), 'closed');
  assert.equal(type({ previewPassword: '' }), 'closed');
  assert.equal(type({ previewPassword: undefined, host: 'localhost:3000' }), 'next');
  assert.equal(type({ previewPassword: undefined, host: 'www.example.com' }), 'next');
});

test('exempt paths pass without a password; look-alikes do not', () => {
  assert.equal(type({ pathname: '/api/revalidate/shopify' }), 'next');
  assert.equal(type({ pathname: '/api/revalidate/shopify/../../x' }), 'challenge');
  assert.equal(type({ pathname: '/api/revalidate/shopify', previewPassword: undefined }), 'next');
});

test('maintenance: holding page, team unlock, cookie, exempt webhook', () => {
  const m = { maintenanceKey: 'k' };
  assert.equal(type({ ...m, host: 'www.example.com' }), 'hold');
  assert.equal(type({ ...m, teamParam: 'k' }), 'unlock');
  assert.equal(type({ ...m, teamParam: 'bad' }), 'hold');
  assert.equal(type({ ...m, teamCookie: 'k', authorization: basic('preview', 'secret') }), 'next');
  assert.equal(type({ ...m, pathname: '/api/revalidate/shopify' }), 'next');
});
