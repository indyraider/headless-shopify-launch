import { NextResponse, type NextRequest } from 'next/server';
import { decideGate, TEAM_COOKIE } from '@/lib/gate';
import { buildRedirectMap, lookupRedirect } from '@/lib/redirects';
import REDIRECTS from '@/lib/redirects.json';

const redirectMap = buildRedirectMap(REDIRECTS);

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  /* Redirects first, one hop. Query string is carried over. */
  const to = lookupRedirect(redirectMap, pathname);
  if (to) {
    const url = new URL(to, request.url);
    if (!url.search) url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 308);
  }

  const key = process.env.MAINTENANCE_KEY;
  const result = decideGate({
    host: request.headers.get('host'),
    pathname,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    liveOnVercelApp: process.env.LIVE_ON_VERCEL_APP === 'true',
    previewUser: process.env.PREVIEW_USER,
    previewPassword: process.env.PREVIEW_PASSWORD,
    maintenanceKey: key,
    teamParam: searchParams.get('team'),
    teamCookie: request.cookies.get(TEAM_COOKIE)?.value,
    authorization: request.headers.get('authorization'),
  });

  switch (result.type) {
    case 'unlock': {
      const clean = request.nextUrl.clone();
      clean.searchParams.delete('team');
      const res = NextResponse.redirect(clean, 307);
      res.cookies.set(TEAM_COOKIE, key!, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60 * 60 * 24 });
      return res;
    }
    case 'hold':
      return NextResponse.rewrite(new URL('/holding', request.url), {
        status: 503,
        headers: { 'retry-after': '3600', 'cache-control': 'no-store' },
      });
    case 'closed':
      return new NextResponse('Preview is locked: set PREVIEW_PASSWORD for this deployment.', {
        status: 503,
        headers: { 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'no-store' },
      });
    case 'challenge':
      return new NextResponse('Authentication required', {
        status: 401,
        headers: {
          'WWW-Authenticate': 'Basic realm="Preview", charset="UTF-8"',
          'x-robots-tag': 'noindex, nofollow',
          'cache-control': 'no-store',
        },
      });
    default:
      return NextResponse.next();
  }
}

export const config = {
  /* Everything except Next's static output, the favicon and image files. Image
     files stay open because Next's optimizer re-fetches them without the
     caller's Authorization header and would get a 401 instead of an image. */
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpe?g|gif|webp|avif|svg|ico)$).*)'],
};
