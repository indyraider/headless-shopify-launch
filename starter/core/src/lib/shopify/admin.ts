import 'server-only';
import { SHOPIFY_API_VERSION } from './client';

/* Admin API access, two ways:
   1. Dev Dashboard app (new stores): SHOPIFY_ADMIN_CLIENT_ID + SHOPIFY_ADMIN_CLIENT_SECRET.
      The server swaps them for a token that lasts 24 hours and keeps it in memory.
   2. Legacy custom app (older stores): SHOPIFY_ADMIN_API_TOKEN, a fixed shpat_ token. */

const env = () => process.env;

export function isAdminConfigured(): boolean {
  const e = env();
  return Boolean(e.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN && (e.SHOPIFY_ADMIN_API_TOKEN || (e.SHOPIFY_ADMIN_CLIENT_ID && e.SHOPIFY_ADMIN_CLIENT_SECRET)));
}

/* shortcut: one cached token per server instance; a cold start fetches a new one, which is cheap. */
let cached: { token: string; expiresAt: number } | null = null;
const REFRESH_MARGIN_MS = 5 * 60 * 1000;

async function adminToken(): Promise<string> {
  const e = env();
  if (e.SHOPIFY_ADMIN_API_TOKEN) return e.SHOPIFY_ADMIN_API_TOKEN;
  if (cached && Date.now() < cached.expiresAt - REFRESH_MARGIN_MS) return cached.token;
  const res = await fetch(`https://${e.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: e.SHOPIFY_ADMIN_CLIENT_ID!,
      client_secret: e.SHOPIFY_ADMIN_CLIENT_SECRET!,
    }),
    cache: 'no-store',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) {
    throw new Error(`Admin token exchange failed (${res.status}). Is the app installed on this store, in the same organization?`);
  }
  cached = { token: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 86399) * 1000 };
  return cached.token;
}

/* Shopify Admin GraphQL, never cached. Shopify sends throttling errors with
   HTTP 200, and Next's fetch cache would keep one for the whole window. */
export async function adminFetch<T = any>( // eslint-disable-line @typescript-eslint/no-explicit-any
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  if (!isAdminConfigured()) throw new Error('Admin API is not configured (see .env.example)');
  const res = await fetch(`https://${env().NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'X-Shopify-Access-Token': await adminToken(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? res.status));
  return json.data;
}
