import { cookies } from 'next/headers';
import { isSession, seal, unseal, type CustomerSession } from './seal';

/* Cookie plumbing. Only route handlers may call the setters: Next refuses cookie writes during a Server Component render,
   which is why the account page is client-rendered and every Shopify call goes through /api/account/*. */

const SESSION_COOKIE = 'session';
const FLOW_COOKIE = 'auth_flow';

export function sessionSecret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value) throw new Error('SESSION_SECRET is not set. Generate one: node -e "console.log(require(\'node:crypto\').randomBytes(32).toString(\'hex\'))"');
  return value;
}

const baseCookie = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/' };

export async function getSession(): Promise<CustomerSession | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  const value = raw ? unseal<unknown>(raw, sessionSecret()) : null;
  return isSession(value) ? value : null;
}

export async function setSession(session: CustomerSession): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, seal(session, sessionSecret()), { ...baseCookie, maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/* The in-flight login: state, PKCE verifier and nonce must survive the trip to Shopify and back. */
export interface AuthFlow { state: string; verifier: string; nonce: string; returnTo: string }

export async function setAuthFlow(flow: AuthFlow): Promise<void> {
  (await cookies()).set(FLOW_COOKIE, seal(flow, sessionSecret()), { ...baseCookie, maxAge: 600 });
}

/* Single use: deleting on read stops a leaked verifier being replayed. */
export async function takeAuthFlow(): Promise<AuthFlow | null> {
  const jar = await cookies();
  const raw = jar.get(FLOW_COOKIE)?.value;
  jar.delete(FLOW_COOKIE);
  return raw ? unseal<AuthFlow>(raw, sessionSecret()) : null;
}
