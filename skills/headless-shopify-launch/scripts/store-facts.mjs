#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { loadEnv, usage } from './lib/env.mjs';
import { adminGraphql, adminToken, storefrontGraphql } from './lib/shopify.mjs';

const HELP = `Usage: node store-facts.mjs <projectDir>

Read-only. Prints facts about the store that the interview left as "check in stage 2":
product count, shipping countries, Markets countries, store owner, customer accounts,
stored redirect count, dev store or not, and the Admin app's scopes.
Needs the Storefront keys; the Admin part needs the Admin app keys (read_products,
read_inventory, read_online_store_navigation, read_publications). Never prints a key.`;

const ADMIN = `{
  all: productsCount { count precision }
  active: productsCount(query: "status:active") { count }
  shop { name shopOwnerName shipsToCountries customerAccounts plan { publicDisplayName partnerDevelopment } customerAccountsV2 { customerAccountsVersion } }
  currentAppInstallation { accessScopes { handle } }
}`;
const REDIRECTS = '{ urlRedirectsCount { count } }';
const STOREFRONT = '{ localization { availableCountries { isoCode name } } }';

/* Pure. admin: the Admin data plus urlRedirectsCount (null when denied), or null when no Admin keys.
   storefront: the Storefront data, or null when it could not be read. Returns plain text lines. */
export function summarize(admin, storefront) {
  const lines = [];
  const markets = storefront?.localization?.availableCountries?.map((c) => c.isoCode).sort();
  const ships = admin?.shop?.shipsToCountries && [...admin.shop.shipsToCountries].sort();
  if (admin) {
    const p = admin.all;
    lines.push(`Products: ${p.count}${p.precision === 'EXACT' ? '' : '+'} (${admin.active.count} active)`);
    lines.push(`Ships to (shipping zones): ${ships.join(', ') || 'none'}`);
  } else {
    lines.push('Admin part skipped: it needs the Admin app keys (stage 2, Shopify step 3).');
  }
  if (markets) lines.push(`Markets countries: ${markets.join(', ') || 'none'}`);
  else lines.push('Markets countries: not readable (check the Storefront keys)');
  if (ships && markets) {
    const only = (a, b) => a.filter((c) => !b.includes(c)).join(', ');
    if (only(markets, ships)) lines.push(`In Markets but no shipping zone: ${only(markets, ships)}`);
    if (only(ships, markets)) lines.push(`In a shipping zone but not in Markets: ${only(ships, markets)}`);
  }
  if (admin) {
    const s = admin.shop;
    lines.push(`Store owner: ${s.shopOwnerName}`);
    lines.push(`Customer accounts: ${s.customerAccounts} (${s.customerAccountsV2?.customerAccountsVersion ?? 'unknown version'})`);
    lines.push(admin.urlRedirectsCount ? `Stored redirects: ${admin.urlRedirectsCount.count}` : 'Stored redirects: not readable (add read_online_store_navigation)');
    lines.push(s.plan.partnerDevelopment ? 'Dev store: yes (cannot go live)' : 'Dev store: no');
    lines.push(`App scopes: ${admin.currentAppInstallation.accessScopes.map((x) => x.handle).join(', ')}`);
  }
  return lines;
}

async function main() {
  const args = process.argv.slice(2);
  usage(HELP, args);
  const env = loadEnv(args.find((a) => !a.startsWith('--')));
  const storefront = await storefrontGraphql(env, STOREFRONT).catch(() => null);
  let admin = null;
  try {
    const token = await adminToken(env);
    admin = await adminGraphql(env, ADMIN, {}, token);
    // Separate request: a denied scope here must not empty the rest.
    admin.urlRedirectsCount = await adminGraphql(env, REDIRECTS, {}, token).then((d) => d.urlRedirectsCount, () => null);
  } catch (e) {
    if (!/SHOPIFY_ADMIN_CLIENT_ID/.test(e.message)) console.error(`Admin part failed: ${e.message}`);
    admin = null;
  }
  console.log(summarize(admin, storefront).join('\n'));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e.message); process.exit(1); });
