#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { usage } from './lib/env.mjs';

const HELP = `Usage: node check-old-urls.mjs <urlsFile|sitemapUrl> <baseUrl>

Checks every old URL against <baseUrl> (for example the preview site). Redirects are not followed
automatically. PASS = 200, or one 301/308 hop to a page that returns 200.
FAIL = 404, 5xx, a chain longer than one hop, or a loop.
Old URLs come from a text file (one URL or path per line) or a sitemap URL (a sitemap index is followed one level).
If PREVIEW_USER and PREVIEW_PASSWORD are set in the environment, they are sent as Basic auth.
Five requests at a time. Writes <urlsFile>.results.csv (or old-urls.results.csv for a sitemap).`;

/* Pure. steps: [{ status, location }] in order, last one is the final response. */
export function classify(steps) {
  const [first, second, ...rest] = steps;
  if (first.status === 200) return { ok: true, note: '200' };
  const isRedirect = (s) => [301, 302, 307, 308].includes(s.status);
  if (!isRedirect(first)) return { ok: false, note: `HTTP ${first.status}` };
  if (!second) return { ok: false, note: `redirect to ${first.location} not followed` };
  if (second.status === 200 && rest.length === 0) return { ok: [301, 308].includes(first.status), note: [301, 308].includes(first.status) ? `${first.status} -> 200` : `${first.status} is not permanent` };
  if (isRedirect(second)) return { ok: false, note: 'chain longer than one hop or loop' };
  return { ok: false, note: `redirect lands on HTTP ${second.status}` };
}

export function parseSitemap(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
}

export function toPath(line) {
  const t = line.trim();
  if (!t || t.startsWith('#')) return null;
  try { const u = new URL(t); return u.pathname + u.search; } catch { return t.startsWith('/') ? t : `/${t}`; }
}

async function request(url, auth) {
  const res = await fetch(url, { redirect: 'manual', headers: auth ? { Authorization: auth } : {} });
  return { status: res.status, location: res.headers.get('location') };
}

export async function check(path, base, auth) {
  const steps = [];
  let url = new URL(path, base).toString();
  const own = new URL(base).origin;
  const seen = new Set();
  for (let i = 0; i < 3; i++) {
    if (seen.has(url)) break;
    seen.add(url);
    // The preview password goes only to our own site, never to a host a redirect points at.
    const step = await request(url, new URL(url).origin === own ? auth : undefined);
    steps.push(step);
    if (![301, 302, 307, 308].includes(step.status) || !step.location) break;
    url = new URL(step.location, url).toString();
  }
  return classify(steps);
}

async function loadList(src) {
  if (/^https?:/i.test(src)) {
    const fetchText = async (u) => (await fetch(u)).text();
    let urls = parseSitemap(await fetchText(src));
    if (urls.some((u) => u.endsWith('.xml'))) {
      const nested = await Promise.all(urls.filter((u) => u.endsWith('.xml')).map(async (u) => parseSitemap(await fetchText(u))));
      urls = [...urls.filter((u) => !u.endsWith('.xml')), ...nested.flat()];
    }
    return urls;
  }
  return readFileSync(src, 'utf8').split(/\r?\n/);
}

async function main() {
  const args = process.argv.slice(2);
  usage(HELP, args, 2);
  const [src, base] = args.filter((a) => !a.startsWith('--'));
  const paths = [...new Set((await loadList(src)).map(toPath).filter(Boolean))];
  const { PREVIEW_USER, PREVIEW_PASSWORD } = process.env;
  const auth = PREVIEW_PASSWORD ? `Basic ${Buffer.from(`${PREVIEW_USER || 'preview'}:${PREVIEW_PASSWORD}`).toString('base64')}` : undefined;

  const results = new Array(paths.length);
  let next = 0;
  await Promise.all(Array.from({ length: 5 }, async () => {
    while (next < paths.length) {
      const i = next++;
      try { results[i] = await check(paths[i], base, auth); }
      catch (e) { results[i] = { ok: false, note: `error: ${e.message}` }; }
    }
  }));

  const failed = results.filter((r) => !r.ok).length;
  const csv = ['path,result,note', ...paths.map((p, i) => `"${p.replace(/"/g, '""')}",${results[i].ok ? 'PASS' : 'FAIL'},"${results[i].note.replace(/"/g, '""')}"`)].join('\n') + '\n';
  const out = /^https?:/i.test(src) ? 'old-urls.results.csv' : `${src}.results.csv`;
  writeFileSync(out, csv);
  paths.forEach((p, i) => { if (!results[i].ok) console.log(`FAIL  ${p}  ${results[i].note}`); });
  console.log(`${paths.length - failed} passed, ${failed} failed, ${paths.length} checked. CSV: ${out}`);
  process.exit(failed ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
