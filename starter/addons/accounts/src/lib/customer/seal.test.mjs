import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seal, unseal, isExpired, isSession } from './seal.ts';
import { safeReturnTo, siteOrigin, callbackUri, loginRedirectTarget } from './origin.ts';

const SECRET = 'a'.repeat(64);

test('seal round-trips and rejects tampering and wrong keys', () => {
  const sealed = seal({ a: 1 }, SECRET);
  assert.deepEqual(unseal(sealed, SECRET), { a: 1 });
  assert.equal(unseal(sealed, 'b'.repeat(64)), null);
  assert.equal(unseal(sealed.slice(0, -2) + 'AA', SECRET), null);
  assert.equal(unseal('short', SECRET), null);
});

test('seal refuses a value too big for a cookie', () => {
  assert.throws(() => seal({ x: 'y'.repeat(5000) }, SECRET), /cookie limit/);
});

test('isExpired fires 60 seconds early; isSession checks shape', () => {
  assert.equal(isExpired({ expiresAt: 100_000 }, 30_000), false);
  assert.equal(isExpired({ expiresAt: 100_000 }, 45_000), true);
  assert.equal(isSession({ accessToken: 'a', refreshToken: 'r', customerId: 'c', expiresAt: 1 }), true);
  assert.equal(isSession({ accessToken: 'a' }), false);
});

test('safeReturnTo only returns local paths', () => {
  assert.equal(safeReturnTo('/orders?x=1'), '/orders?x=1');
  for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', '/.//evil.example', '/..//evil.example', '/a/..//evil.example', '/./\\evil.example', null, '']) {
    assert.equal(safeReturnTo(bad), '/account', String(bad));
  }
});

test('callback uses the configured site, unless the host is listed as its own origin', () => {
  const req = { nextUrl: { origin: 'https://abc-123.vercel.app', hostname: 'abc-123.vercel.app' } };
  const env = { NEXT_PUBLIC_SITE_URL: 'https://www.example.com' };
  assert.equal(callbackUri(req, env), 'https://www.example.com/api/auth/callback');
  assert.equal(siteOrigin(req, { ...env, AUTH_OWN_ORIGIN_HOSTS: 'abc-123.vercel.app' }), 'https://abc-123.vercel.app');
  assert.equal(siteOrigin(req, {}), 'https://abc-123.vercel.app');
});

test('login on another host first moves to the configured site, keeping path and query', () => {
  const env = { NEXT_PUBLIC_SITE_URL: 'https://www.example.com' };
  const req = (origin, hostname) => ({ nextUrl: { origin, hostname, pathname: '/api/auth/login', search: '?returnTo=/orders' } });
  assert.equal(loginRedirectTarget(req('https://abc.vercel.app', 'abc.vercel.app'), env), 'https://www.example.com/api/auth/login?returnTo=/orders');
  assert.equal(loginRedirectTarget(req('https://www.example.com', 'www.example.com'), env), null);
  assert.equal(loginRedirectTarget(req('https://abc.vercel.app', 'abc.vercel.app'), { ...env, AUTH_OWN_ORIGIN_HOSTS: 'abc.vercel.app' }), null);
});
