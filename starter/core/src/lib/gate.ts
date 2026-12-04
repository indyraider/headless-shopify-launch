/* Every access decision the proxy makes, as a pure function so it can be
   tested under bare node. proxy.ts only turns the result into a response. */
import { isPreviewExempt } from './preview-exempt.ts';
import { isPublicHost, isVercelAppHost } from './host.ts';

export const TEAM_COOKIE = 'team_access';

export interface GateInput {
  host: string | null;
  pathname: string;
  siteUrl?: string;
  /* LIVE_ON_VERCEL_APP=true: the site url's exact *.vercel.app host is the live site. */
  liveOnVercelApp?: boolean;
  previewUser?: string;
  previewPassword?: string;
  maintenanceKey?: string;
  teamParam: string | null;
  teamCookie?: string;
  authorization: string | null;
}

export type GateResult =
  | { type: 'next' }
  | { type: 'unlock' } // set the team cookie, drop ?team= from the URL
  | { type: 'hold' } // show /holding with a 503
  | { type: 'challenge' } // 401 Basic auth prompt
  | { type: 'closed' }; // 503: preview host with no password set

/* Length-independent comparison, so response timing does not leak the password. */
export function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function basicCredentials(header: string | null): { user: string; pass: string } | null {
  if (!header?.startsWith('Basic ')) return null;
  let decoded = '';
  try {
    decoded = atob(header.slice(6));
  } catch {
    return null;
  }
  // Split on the FIRST colon only: a password may contain one.
  const i = decoded.indexOf(':');
  return i === -1 ? null : { user: decoded.slice(0, i), pass: decoded.slice(i + 1) };
}

export function decideGate(input: GateInput): GateResult {
  const exempt = isPreviewExempt(input.pathname);

  /* Holding page first, so a customer never meets a password prompt during a switch. */
  if (!exempt && input.maintenanceKey) {
    if (input.teamParam && safeEqual(input.teamParam, input.maintenanceKey)) return { type: 'unlock' };
    if (!input.teamCookie || !safeEqual(input.teamCookie, input.maintenanceKey)) return { type: 'hold' };
  }

  if (exempt) return { type: 'next' };
  if (isPublicHost(input.host, input.siteUrl, input.liveOnVercelApp)) return { type: 'next' };

  if (!input.previewPassword) {
    /* Fail closed on *.vercel.app. Removing the password once exposed every
       preview host of a store. Localhost and other hosts stay open. */
    return isVercelAppHost(input.host) ? { type: 'closed' } : { type: 'next' };
  }

  const creds = basicCredentials(input.authorization);
  if (
    creds &&
    safeEqual(creds.user, input.previewUser || 'preview') &&
    safeEqual(creds.pass, input.previewPassword)
  ) {
    return { type: 'next' };
  }
  return { type: 'challenge' };
}
