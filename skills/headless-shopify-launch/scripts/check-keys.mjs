#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lintEnv, loadEnv, usage } from './lib/env.mjs';
import { adminGraphql, adminToken, storefrontGraphql } from './lib/shopify.mjs';

const HELP = `Usage: node check-keys.mjs <projectDir>

Reads <projectDir>/.env.local and makes one real call per service whose variables are present.
Prints PASS, FAIL or MISSING per variable NAME. Never prints a value.
Exit code 1 if any check fails. Also warns about damaged lines in .env.local
(a value cut short or split, or a name set twice), by line number only.

Services: Shopify storefront, Shopify admin, webhook secret, and the add-ons' keys
(Sanity, Typesense, Klaviyo) when their variables are present.`;

const has = (env, n) => Boolean(env[n]);

/* Each check: { service, vars: [names], optionalVars, run(env) }. run throws on failure. */
export const checks = [
  {
    service: 'Shopify storefront',
    vars: ['NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN', 'NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN'],
    run: async (env) => { await storefrontGraphql(env, '{ shop { name } }'); },
  },
  {
    service: 'Shopify admin',
    vars: (env) => env.SHOPIFY_ADMIN_API_TOKEN ? ['NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN', 'SHOPIFY_ADMIN_API_TOKEN'] : ['NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN', 'SHOPIFY_ADMIN_CLIENT_ID', 'SHOPIFY_ADMIN_CLIENT_SECRET'],
    optional: true,
    run: async (env) => { await adminGraphql(env, '{ shop { name } }', {}, await adminToken(env)); },
  },
  {
    service: 'Webhook secret',
    vars: ['SHOPIFY_WEBHOOK_SECRET'],
    optional: true,
    run: async () => {}, // presence only: nothing can verify it without a signed delivery
  },
  {
    service: 'Sanity',
    vars: ['NEXT_PUBLIC_SANITY_PROJECT_ID', 'NEXT_PUBLIC_SANITY_DATASET'],
    optional: true,
    run: async (env) => {
      const headers = env.SANITY_READ_TOKEN ? { Authorization: `Bearer ${env.SANITY_READ_TOKEN}` } : {};
      const url = `https://${env.NEXT_PUBLIC_SANITY_PROJECT_ID}.api.sanity.io/v2025-02-19/data/query/${env.NEXT_PUBLIC_SANITY_DATASET}?query=${encodeURIComponent('count(*)')}`;
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    },
    extra: ['SANITY_READ_TOKEN', 'SANITY_WEBHOOK_SECRET'],
  },
  {
    service: 'Typesense admin',
    vars: ['TYPESENSE_HOST', 'TYPESENSE_ADMIN_KEY'],
    optional: true,
    run: async (env) => {
      const res = await fetch(`https://${env.TYPESENSE_HOST}/collections`, { headers: { 'X-TYPESENSE-API-KEY': env.TYPESENSE_ADMIN_KEY } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    },
  },
  {
    service: 'Typesense search key',
    vars: ['TYPESENSE_HOST', 'TYPESENSE_SEARCH_KEY'],
    optional: true,
    run: async (env) => {
      const res = await fetch(`https://${env.TYPESENSE_HOST}/collections/products/documents/search?q=*&query_by=title&per_page=1`, { headers: { 'X-TYPESENSE-API-KEY': env.TYPESENSE_SEARCH_KEY } });
      /* 404 means the key was accepted and the index is not built yet. */
      if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
    },
  },
  {
    service: 'Klaviyo',
    vars: ['KLAVIYO_PRIVATE_KEY'],
    optional: true,
    run: async (env) => {
      const res = await fetch('https://a.klaviyo.com/api/profiles/?page[size]=1', {
        headers: { Authorization: `Klaviyo-API-Key ${env.KLAVIYO_PRIVATE_KEY}`, revision: '2025-10-15' },
      });
      if (res.status === 403) throw new Error('HTTP 403: key lacks the profiles read scope');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    },
    extra: ['KLAVIYO_LIST_ID', 'NEXT_PUBLIC_KLAVIYO_COMPANY_ID'],
  },
];

/* Pure: decides which checks apply. A check applies when it is required, or when any of its variables is set. */
export function plan(env) {
  return checks.map((c) => {
    const vars = typeof c.vars === 'function' ? c.vars(env) : c.vars;
    const touched = [...vars, ...(c.extra ?? [])].some((n) => has(env, n));
    return { ...c, vars, active: !c.optional || touched };
  }).filter((c) => c.active);
}

/* Runs the plan and returns { lines, failed }. Pure apart from the check calls, so tests can pass fake checks. */
export async function runPlan(env, checkList = plan(env)) {
  const lines = [];
  let failed = false;
  for (const c of checkList) {
    const missing = c.vars.filter((n) => !has(env, n));
    for (const n of missing) lines.push(`MISSING  ${n}  (${c.service})`);
    /* A required check with missing variables is a failure; an optional one was only partly filled in. */
    if (missing.length) { if (!c.optional) failed = true; continue; }
    try {
      await c.run(env);
      for (const n of c.vars) lines.push(`PASS     ${n}  (${c.service})`);
      /* Extras are only looked at, never tested: say SET, not PASS. */
      for (const n of c.extra ?? []) lines.push(has(env, n) ? `SET      ${n}  (${c.service}, present, not tested)` : `MISSING  ${n}  (${c.service}, extra)`);
    } catch (e) {
      failed = true;
      for (const n of c.vars) lines.push(`FAIL     ${n}  (${c.service}: ${String(e.message).slice(0, 200)})`);
    }
  }
  return { lines, failed };
}

async function main() {
  const args = process.argv.slice(2);
  usage(HELP, args);
  const projectDir = args.find((a) => !a.startsWith('--'));
  const { lines, failed } = await runPlan(loadEnv(projectDir));
  /* A cut or doubled line is reported by line number only, never by value. */
  for (const w of lintEnv(readFileSync(join(projectDir, '.env.local'), 'utf8'))) lines.push(`WARNING  .env.local ${w}`);
  console.log(lines.join('\n'));
  process.exit(failed ? 1 : 0);
}

import { pathToFileURL } from 'node:url';
if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
