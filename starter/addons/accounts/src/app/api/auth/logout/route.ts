import { NextResponse, type NextRequest } from 'next/server';
import { buildLogoutUrl } from '@/lib/customer/shopify';
import { clearSession, getSession } from '@/lib/customer/session';
import { siteOrigin } from '@/lib/customer/origin';

/* Sign out. POST, so an <img src="/api/auth/logout"> on another page cannot do it.
   Two sessions end: ours and Shopify's. Clearing only our cookie lets the next sign-in click walk straight back in. */
export async function POST(request: NextRequest) {
  const session = await getSession();
  const home = new URL('/', siteOrigin(request)).toString();
  await clearSession();
  return NextResponse.json({ redirectTo: session ? buildLogoutUrl(session, home) : home });
}
