import { NextResponse, type NextRequest } from 'next/server';
import { buildAuthorizeUrl, createPkce, isConfigured, randomToken } from '@/lib/customer/shopify';
import { setAuthFlow } from '@/lib/customer/session';
import { callbackUri, loginRedirectTarget, safeReturnTo } from '@/lib/customer/origin';

/* Starts a login: redirects to Shopify's hosted sign-in. GET because it is a plain link;
   the worst a forged request can do is send someone to a Shopify login page. */
export async function GET(request: NextRequest) {
  if (!isConfigured()) {
    return NextResponse.json({ error: 'Sign-in is not configured. See ADDON.md: SHOPIFY_SHOP_ID, SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID, SESSION_SECRET.' }, { status: 503 });
  }
  /* Start on the host the callback returns to (see loginRedirectTarget). */
  const home = loginRedirectTarget(request);
  if (home) return NextResponse.redirect(home);
  const { verifier, challenge } = createPkce();
  const state = randomToken();
  const nonce = randomToken();
  await setAuthFlow({ state, verifier, nonce, returnTo: safeReturnTo(request.nextUrl.searchParams.get('returnTo')) });
  return NextResponse.redirect(buildAuthorizeUrl({ redirectUri: callbackUri(request), challenge, state, nonce }));
}
