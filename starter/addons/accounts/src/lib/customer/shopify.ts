import crypto from 'node:crypto';
import { SHOPIFY_API_VERSION } from '../shopify/client';
import { isExpired, type CustomerSession } from './seal';

/* Shopify Customer Account API: OAuth with PKCE, run on the server; tokens live in a sealed httpOnly cookie.
   The Headless channel issues a PUBLIC client (client ID, no secret). If you have a secret, set
   SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET and it is sent as Basic auth.

   Two headers are required on every token call from a public client:
     no Origin header     -> 401 invalid_token (the Origin must also be a registered JavaScript origin)
     no User-Agent header -> 403 "You do not have permission to access this website" */

/* Trimmed: a trailing newline in a deployment variable is invisible and breaks only one of these. */
const SHOP_ID = process.env.SHOPIFY_SHOP_ID?.trim();
const CLIENT_ID = process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID?.trim();
const CLIENT_SECRET = process.env.SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_SECRET?.trim();
const USER_AGENT = 'headless-shopify-starter/1.0';
const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL ?? '';

export const isConfigured = () => Boolean(SHOP_ID && CLIENT_ID && process.env.SESSION_SECRET);

function endpoints() {
  const base = `https://shopify.com/authentication/${SHOP_ID}`;
  return {
    authorize: `${base}/oauth/authorize`,
    token: `${base}/oauth/token`,
    logout: `${base}/logout`,
    graphql: `https://shopify.com/${SHOP_ID}/account/customer/api/${SHOPIFY_API_VERSION}/graphql`,
  };
}

/* base64url, never base64: padding or +/ characters in the challenge give a 400 invalid_grant. */
export function createPkce() {
  const verifier = crypto.randomBytes(32).toString('base64url');
  return { verifier, challenge: crypto.createHash('sha256').update(verifier).digest('base64url') };
}
export const randomToken = () => crypto.randomBytes(16).toString('base64url');

export function buildAuthorizeUrl(o: { redirectUri: string; challenge: string; state: string; nonce: string }): string {
  const url = new URL(endpoints().authorize);
  url.searchParams.set('scope', 'openid email customer-account-api:full');
  url.searchParams.set('client_id', CLIENT_ID!);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('redirect_uri', o.redirectUri);
  url.searchParams.set('state', o.state);
  url.searchParams.set('nonce', o.nonce);
  url.searchParams.set('code_challenge', o.challenge);
  url.searchParams.set('code_challenge_method', 'S256');
  return url.toString();
}

interface TokenResponse { access_token: string; refresh_token: string; id_token: string; expires_in: number }

async function postToken(body: URLSearchParams, origin: string): Promise<TokenResponse> {
  const headers: Record<string, string> = { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': USER_AGENT, Origin: origin };
  if (CLIENT_SECRET) headers.Authorization = `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`;
  const res = await fetch(endpoints().token, { method: 'POST', headers, body, cache: 'no-store' });
  const text = await res.text();
  /* The reason is one of a short list and each has its own fix: invalid_client (wrong client ID), invalid_token
     (Origin missing or not registered), invalid_grant (code expired or reused), 403 (no User-Agent), 301 (wrong shop ID). */
  if (!res.ok) throw new Error(`Shopify token endpoint ${res.status}: ${text.slice(0, 300)} | origin sent: ${origin}`);
  return JSON.parse(text) as TokenResponse;
}

const toSession = (t: TokenResponse, customerId: string, origin: string): CustomerSession => ({
  accessToken: t.access_token, refreshToken: t.refresh_token, idToken: t.id_token,
  expiresAt: Date.now() + t.expires_in * 1000, customerId, origin,
});

/* The id_token came straight from Shopify's token endpoint over TLS, so reading its claims without checking the
   signature is allowed by OIDC. `sub` is only a key; real authorisation uses the access token. */
function readClaims(idToken: string): { sub?: string; nonce?: string } {
  try { return JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString('utf8')); } catch { return {}; }
}

export async function exchangeCode(o: { code: string; verifier: string; redirectUri: string; nonce: string; origin: string }): Promise<CustomerSession> {
  const tokens = await postToken(new URLSearchParams({
    grant_type: 'authorization_code', client_id: CLIENT_ID!, redirect_uri: o.redirectUri, code: o.code, code_verifier: o.verifier,
  }), o.origin);
  const claims = readClaims(tokens.id_token);
  if (claims.nonce && claims.nonce !== o.nonce) throw new Error('id_token nonce did not match the login attempt');
  if (!claims.sub) throw new Error('id_token carried no customer id');
  return toSession(tokens, `gid://shopify/Customer/${claims.sub}`, o.origin);
}

/* Shopify rotates the refresh token on every use. The caller must save the returned session or the customer is signed out next click. */
export async function refreshSession(s: CustomerSession): Promise<CustomerSession> {
  const origin = s.origin || SITE_ORIGIN;
  const tokens = await postToken(new URLSearchParams({ grant_type: 'refresh_token', client_id: CLIENT_ID!, refresh_token: s.refreshToken }), origin);
  return toSession(tokens, s.customerId, origin);
}

/** Returns the same object when still valid, so callers can compare by identity. */
export const ensureFresh = (s: CustomerSession) => (isExpired(s) ? refreshSession(s) : Promise.resolve(s));

export function buildLogoutUrl(s: CustomerSession, returnTo: string): string {
  const url = new URL(endpoints().logout);
  url.searchParams.set('id_token_hint', s.idToken);
  url.searchParams.set('post_logout_redirect_uri', returnTo);
  return url.toString();
}

/* The access token goes in Authorization RAW, with no "Bearer " prefix: the most common cause of an unexplained 401. */
export async function customerFetch<T>(s: CustomerSession, query: string, variables?: Record<string, unknown>): Promise<T> {
  const res = await fetch(endpoints().graphql, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: s.accessToken, 'User-Agent': USER_AGENT, Origin: s.origin || SITE_ORIGIN },
    body: JSON.stringify({ query, variables }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Customer Account API ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0]?.message ?? 'Customer Account API error');
  return json.data as T;
}
