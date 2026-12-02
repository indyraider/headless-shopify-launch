#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv, usage } from './lib/env.mjs';
import { adminGraphql, adminToken } from './lib/shopify.mjs';

const HELP = `Usage: node export-redirects.mjs <projectDir> [--write]

Pages through the store's URL redirects (Admin API, needs the read_online_store_navigation scope)
and converts them to the [{ "from", "to" }] list that src/lib/redirects.ts reads.
Dry run by default: prints the count and the first 10. With --write, saves
<projectDir>/src/lib/redirects.json.

Rules applied: paths are matched ignoring case and trailing slash (as the site does);
chains are collapsed so every rule is one hop; loops and self-redirects are dropped;
a target on the store's own host or the site's host becomes a plain path.`;

const norm = (p) => (p.replace(/\/+$/, '') || '/').toLowerCase();

/* Pure. rows: [{ path, target }]. hosts: hostnames whose absolute targets become paths. */
export function convertRedirects(rows, hosts = []) {
  const toPath = (t) => {
    try {
      const u = new URL(t);
      return hosts.includes(u.hostname) ? u.pathname + u.search : t;
    } catch {
      return t;
    }
  };
  const map = new Map(); // normalised from -> { from, to }
  for (const r of rows) {
    if (!r?.path || !r?.target) continue;
    const to = toPath(r.target);
    if (norm(r.path) === norm(to)) continue;
    map.set(norm(r.path), { from: r.path, to });
  }
  const out = [];
  for (const [key, rule] of map) {
    let to = rule.to;
    const seen = new Set([key]);
    let loop = false;
    while (!/^https?:/i.test(to) && map.has(norm(to))) {
      const next = norm(to);
      if (seen.has(next)) { loop = true; break; }
      seen.add(next);
      to = map.get(next).to;
    }
    if (!loop && norm(to) !== key) out.push({ from: rule.from, to });
  }
  return out.sort((a, b) => a.from.localeCompare(b.from));
}

const QUERY = `query($after: String) {
  urlRedirects(first: 250, after: $after) { nodes { path target } pageInfo { hasNextPage endCursor } }
}`;

async function main() {
  const args = process.argv.slice(2);
  usage(HELP, args);
  const dir = args.find((a) => !a.startsWith('--'));
  const env = loadEnv(dir);
  const token = await adminToken(env);
  const rows = [];
  let after = null;
  for (;;) {
    const data = await adminGraphql(env, QUERY, { after }, token);
    rows.push(...data.urlRedirects.nodes);
    if (!data.urlRedirects.pageInfo.hasNextPage) break;
    after = data.urlRedirects.pageInfo.endCursor;
  }
  const hosts = [env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN, env.NEXT_PUBLIC_SITE_URL && new URL(env.NEXT_PUBLIC_SITE_URL).hostname].filter(Boolean);
  const rules = convertRedirects(rows, hosts);
  console.log(`Shopify has ${rows.length} redirects; ${rules.length} usable after collapsing chains and dropping loops.`);
  console.log(JSON.stringify(rules.slice(0, 10), null, 2));
  if (args.includes('--write')) {
    const file = join(dir, 'src/lib/redirects.json');
    writeFileSync(file, JSON.stringify(rules, null, 2) + '\n');
    console.log(`Wrote ${file}`);
  } else {
    console.log('Dry run. Add --write to save src/lib/redirects.json.');
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
