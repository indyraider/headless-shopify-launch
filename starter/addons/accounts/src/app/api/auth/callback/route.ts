import { NextResponse, type NextRequest } from 'next/server';
import { exchangeCode } from '@/lib/customer/shopify';
import { setSession, takeAuthFlow } from '@/lib/customer/session';
import { callbackUri, safeReturnTo, siteOrigin } from '@/lib/customer/origin';

/* Where Shopify sends the customer back after sign-in. */
function fail(request: NextRequest, reason: string) {
  /* Detail goes to the server log, not the query string, which is a phishing surface. */
  console.error('[auth/callback]', reason);
  return NextResponse.redirect(new URL('/account?error=signin', request.nextUrl.origin));
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const flow = await takeAuthFlow();
  if (params.get('error')) return fail(request, `${params.get('error')}: ${params.get('error_description') ?? ''}`);
  const code = params.get('code');
  const state = params.get('state');
  if (!code || !state) return fail(request, 'callback missing code or state');
  if (!flow) return fail(request, 'no login in progress (flow cookie missing or expired)');
  /* CSRF: without this check an attacker could log the victim's browser into the attacker's account. */
  if (state !== flow.state) return fail(request, 'state mismatch');

  try {
    await setSession(await exchangeCode({
      code, verifier: flow.verifier, redirectUri: callbackUri(request), nonce: flow.nonce,
      /* Must match a JavaScript origin registered in Shopify, or the token call answers 401 invalid_token. */
      origin: siteOrigin(request),
    }));
  } catch (error) {
    return fail(request, error instanceof Error ? error.message : String(error));
  }
  return NextResponse.redirect(new URL(safeReturnTo(flow.returnTo), request.nextUrl.origin));
}
