import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lintEnv, parseEnv, upsertEnv } from './lib/env.mjs';
import { setKey, cleanValue, clipboardCommands } from './set-key.mjs';
import { adminToken } from './lib/shopify.mjs';
import { plan, runPlan } from './check-keys.mjs';
import { convertRedirects } from './export-redirects.mjs';
import { classify, parseSitemap, toPath } from './check-old-urls.mjs';
import { pickHeadless } from './publish-to-headless.mjs';
import { shouldCopy, copyStarter } from './copy-starter.mjs';
import { summarize } from './store-facts.mjs';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('parseEnv skips comments, strips quotes, treats empty as unset', () => {
  const env = parseEnv('# c\nA=1\nB="two words"\nC=\nexport D=x # note\n  E = y  \n');
  assert.deepEqual(env, { A: '1', B: 'two words', D: 'x', E: 'y' });
});

test('adminToken: legacy token wins, otherwise exchanges client credentials', async () => {
  assert.equal(await adminToken({ SHOPIFY_ADMIN_API_TOKEN: 'legacy' }), 'legacy');
  let seen;
  const fakeFetch = async (url, init) => { seen = { url, body: init.body.toString() }; return { ok: true, status: 200, json: async () => ({ access_token: 'tok' }) }; };
  const env = { NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: 's.myshopify.com', SHOPIFY_ADMIN_CLIENT_ID: 'id', SHOPIFY_ADMIN_CLIENT_SECRET: 'sec' };
  assert.equal(await adminToken(env, fakeFetch), 'tok');
  assert.equal(seen.url, 'https://s.myshopify.com/admin/oauth/access_token');
  assert.match(seen.body, /grant_type=client_credentials/);
  await assert.rejects(adminToken({ NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN: 's' }), /SHOPIFY_ADMIN_CLIENT_ID/);
});

test('check-keys plan: optional services only run when a variable is present', () => {
  const names = (env) => plan(env).map((c) => c.service);
  assert.deepEqual(names({}), ['Shopify storefront']);
  assert.deepEqual(names({ KLAVIYO_PRIVATE_KEY: 'x', SHOPIFY_ADMIN_CLIENT_ID: 'a' }), ['Shopify storefront', 'Shopify admin', 'Klaviyo']);
});

test('convertRedirects collapses chains, drops loops and self-redirects, localises hosts', () => {
  const out = convertRedirects([
    { path: '/a', target: '/b' },
    { path: '/b', target: '/c' },
    { path: '/x', target: '/y' },
    { path: '/y', target: '/x' },
    { path: '/same/', target: '/SAME' },
    { path: '/old', target: 'https://shop.myshopify.com/new?x=1' },
    { path: '/ext', target: 'https://other.example/p' },
  ], ['shop.myshopify.com']);
  assert.deepEqual(out, [
    { from: '/a', to: '/c' },
    { from: '/b', to: '/c' },
    { from: '/ext', to: 'https://other.example/p' },
    { from: '/old', to: '/new?x=1' },
  ]);
});

test('classify: 200, one permanent hop, chains, loops, errors', () => {
  const r = (status, location) => ({ status, location });
  assert.equal(classify([r(200)]).ok, true);
  assert.equal(classify([r(301, '/n'), r(200)]).ok, true);
  assert.equal(classify([r(308, '/n'), r(200)]).ok, true);
  assert.equal(classify([r(302, '/n'), r(200)]).ok, false);
  assert.equal(classify([r(301, '/n'), r(301, '/m'), r(200)]).ok, false);
  assert.equal(classify([r(301, '/n'), r(404)]).ok, false);
  assert.equal(classify([r(404)]).ok, false);
  assert.equal(classify([r(503)]).ok, false);
});

test('sitemap and path parsing', () => {
  assert.deepEqual(parseSitemap('<urlset><url><loc>https://a/x?a=1&amp;b=2</loc></url></urlset>'), ['https://a/x?a=1&b=2']);
  assert.equal(toPath('https://a.example/p/q?x=1'), '/p/q?x=1');
  assert.equal(toPath('p/q'), '/p/q');
  assert.equal(toPath('# note'), null);
});

test('pickHeadless', () => {
  assert.equal(pickHeadless([{ id: '1', name: 'Online Store' }, { id: '2', name: 'Headless' }]).id, '2');
  assert.throws(() => pickHeadless([{ id: '1', name: 'Online Store' }]), /No Headless/);
});

test('runPlan: a required check with missing vars fails; extras print SET, not PASS', async () => {
  const ok = { service: 'S', vars: ['A'], extra: ['X', 'Y'], run: async () => {} };
  const r1 = await runPlan({ A: '1', X: '1' }, [ok]);
  assert.equal(r1.failed, false);
  assert.ok(r1.lines.some((l) => l.startsWith('PASS') && l.includes(' A ')));
  assert.ok(r1.lines.some((l) => l.startsWith('SET') && l.includes(' X ')));
  assert.ok(r1.lines.some((l) => l.startsWith('MISSING') && l.includes(' Y ')));
  assert.equal((await runPlan({}, [{ ...ok, extra: [] }])).failed, true, 'required, missing');
  assert.equal((await runPlan({}, [{ ...ok, optional: true }])).failed, false, 'optional, missing');
  assert.equal((await runPlan({ A: '1' }, [{ ...ok, run: async () => { throw new Error('HTTP 401'); } }])).failed, true);
});

test('shouldCopy blocks keys, installed packages and build output', () => {
  for (const p of ['.env.local', '.env.production.local', 'node_modules/x/y.js', 'sub/.next/z', 'tsconfig.tsbuildinfo', '.DS_Store', 'out/index.html', 'studio/.env']) assert.equal(shouldCopy(p), false, p);
  for (const p of ['.env.example', 'src/a.ts', 'src/app/out/page.tsx']) assert.equal(shouldCopy(p), true, p);
});

test('copyStarter keeps the project .env.local, skips packages, merges .gitignore', () => {
  const src = mkdtempSync(join(tmpdir(), 'src-'));
  const proj = mkdtempSync(join(tmpdir(), 'proj-'));
  mkdirSync(join(src, 'src'));
  mkdirSync(join(src, 'node_modules/pkg'), { recursive: true });
  writeFileSync(join(src, 'src/a.ts'), 'a');
  writeFileSync(join(src, '.env.example'), 'KEY=');
  writeFileSync(join(src, '.env.local'), 'OTHER_STORE_KEY=secret');
  writeFileSync(join(src, 'node_modules/pkg/i.js'), 'x');
  writeFileSync(join(src, '.gitignore'), 'node_modules\n.env*\n!.env.example\n');
  writeFileSync(join(proj, '.env.local'), 'MINE=1');
  writeFileSync(join(proj, '.gitignore'), '.env*\ndist\n');
  const { skipped } = copyStarter(src, proj);
  assert.equal(readFileSync(join(proj, '.env.local'), 'utf8'), 'MINE=1');
  assert.equal(existsSync(join(proj, 'node_modules')), false);
  assert.ok(existsSync(join(proj, '.env.example')) && existsSync(join(proj, 'src/a.ts')));
  assert.ok(skipped.includes('.env.local') && skipped.includes('node_modules'));
  assert.equal(readFileSync(join(proj, '.gitignore'), 'utf8'), '.env*\ndist\nnode_modules\n!.env.example\n');
  assert.throws(() => copyStarter(join(src, 'missing'), proj), /not found/);
});

test('copyStarter keeps the project\'s own AGENTS.md and CLAUDE.md, copies them when missing', () => {
  const src = mkdtempSync(join(tmpdir(), 'src-'));
  const proj = mkdtempSync(join(tmpdir(), 'proj-'));
  writeFileSync(join(src, 'AGENTS.md'), 'starter agents');
  writeFileSync(join(src, 'CLAUDE.md'), 'starter claude');
  writeFileSync(join(proj, 'CLAUDE.md'), 'mine');
  const { skipped } = copyStarter(src, proj);
  assert.equal(readFileSync(join(proj, 'CLAUDE.md'), 'utf8'), 'mine');
  assert.equal(readFileSync(join(proj, 'AGENTS.md'), 'utf8'), 'starter agents');
  assert.deepEqual(skipped, ['CLAUDE.md']);
  // An add-on's notes land in docs/addons/<name>.md, never in the project root.
  const addon = join(mkdtempSync(join(tmpdir(), 'addons-')), 'search');
  mkdirSync(addon);
  writeFileSync(join(addon, 'ADDON.md'), 'notes');
  copyStarter(addon, proj);
  assert.equal(readFileSync(join(proj, 'docs', 'addons', 'search.md'), 'utf8'), 'notes');
  assert.ok(!existsSync(join(proj, 'ADDON.md')));
});

test('summarize: matching country lists print no mismatch line, differing lists do', () => {
  const admin = (ships) => ({
    all: { count: 17, precision: 'EXACT' }, active: { count: 15 },
    shop: { shopOwnerName: 'A B', shipsToCountries: ships, customerAccounts: 'OPTIONAL', customerAccountsV2: { customerAccountsVersion: 'NEW_CUSTOMER_ACCOUNTS' }, plan: { partnerDevelopment: true } },
    urlRedirectsCount: { count: 0 }, currentAppInstallation: { accessScopes: [{ handle: 'read_products' }] },
  });
  const sf = { localization: { availableCountries: [{ isoCode: 'US' }, { isoCode: 'CA' }] } };
  const same = summarize(admin(['CA', 'US']), sf);
  assert.ok(same.includes('Products: 17 (15 active)') && same.includes('Dev store: yes (cannot go live)'));
  assert.ok(!same.some((l) => /In Markets|not in Markets/.test(l)));
  assert.ok(summarize(admin(['US']), sf).includes('In Markets but no shipping zone: CA'));
  assert.ok(summarize(null, sf).some((l) => l.startsWith('Admin part skipped')));
});

test('upsertEnv replaces the line, drops repeats, keeps the rest, quotes when needed', () => {
  const before = '# keys\nA=1\nB=old\nC=3\nB=older';
  assert.equal(upsertEnv(before, 'B', 'new'), '# keys\nA=1\nB=new\nC=3\n');
  assert.equal(upsertEnv('A=1\n', 'D', 'x y'), "A=1\nD='x y'\n");
  assert.equal(upsertEnv('', 'E', 'v'), 'E=v\n');
  assert.equal(parseEnv(upsertEnv('', 'F', 'a#b$c')).F, 'a#b$c');
  assert.throws(() => upsertEnv('', 'bad-name', 'v'), /Not a variable name/);
  assert.throws(() => upsertEnv('', 'G', 'a\nb'), /line break/);
  assert.throws(() => upsertEnv('', 'H', "it's"), /single quote/);
});

test('lintEnv flags cut lines and doubled names by line number, never by value', () => {
  const w = lintEnv('# c\nA=1\nsecretpartofavalue\n\nA=2\n');
  assert.equal(w.length, 2);
  assert.match(w[0], /line 3 is not NAME=value/);
  assert.match(w[1], /A is set on line 2 and again on line 5/);
  assert.ok(!w.join(' ').includes('secretpartofavalue'));
  assert.deepEqual(lintEnv('A=1\nexport B=2\n'), []);
});

test('setKey trims clipboard whitespace, prints only the length, refuses empty', () => {
  const r = setKey('A=1\n', 'SHOPIFY_ADMIN_CLIENT_SECRET', '  shpss_abc123\n');
  assert.equal(r.next, 'A=1\nSHOPIFY_ADMIN_CLIENT_SECRET=shpss_abc123\n');
  assert.equal(r.message, 'SET  SHOPIFY_ADMIN_CLIENT_SECRET  (12 characters)');
  assert.ok(!r.message.includes('shpss'));
  assert.throws(() => setKey('', 'A', ' \n'), /empty/);
  assert.equal(cleanValue('\tk\r\n'), 'k');
  assert.equal(clipboardCommands('darwin')[0][0], 'pbpaste');
});
