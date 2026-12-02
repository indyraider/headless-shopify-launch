/* Same version as SHOPIFY_API_VERSION in starter/core/src/lib/shopify/client.ts. Each version is
   supported about 12 months, and a retired one is silently answered by the oldest supported version. */
export const SHOPIFY_API_VERSION = '2026-10';

export function shopDomain(env) {
  const d = env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  if (!d) throw new Error('NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN is not set');
  return d;
}

/* Legacy token wins, as in the starter. Otherwise swap Client ID + Client secret for a 24-hour token. */
export async function adminToken(env, fetchFn = fetch) {
  if (env.SHOPIFY_ADMIN_API_TOKEN) return env.SHOPIFY_ADMIN_API_TOKEN;
  if (!env.SHOPIFY_ADMIN_CLIENT_ID || !env.SHOPIFY_ADMIN_CLIENT_SECRET) {
    throw new Error('Set SHOPIFY_ADMIN_CLIENT_ID and SHOPIFY_ADMIN_CLIENT_SECRET (or SHOPIFY_ADMIN_API_TOKEN)');
  }
  const res = await fetchFn(`https://${shopDomain(env)}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: env.SHOPIFY_ADMIN_CLIENT_ID,
      client_secret: env.SHOPIFY_ADMIN_CLIENT_SECRET,
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) {
    throw new Error(`Token exchange failed (HTTP ${res.status}). Is the app released and installed on this store, in the same organization?`);
  }
  return json.access_token;
}

async function graphql(url, headers, query, variables) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) throw new Error(`HTTP ${res.status} ${JSON.stringify(json.errors ?? '').slice(0, 300)}`);
  return json.data;
}

export async function adminGraphql(env, query, variables = {}, token) {
  token ??= await adminToken(env);
  return graphql(`https://${shopDomain(env)}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`, { 'X-Shopify-Access-Token': token }, query, variables);
}

export function storefrontGraphql(env, query, variables = {}) {
  return graphql(
    `https://${shopDomain(env)}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    { 'X-Shopify-Storefront-Access-Token': env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN },
    query,
    variables,
  );
}
