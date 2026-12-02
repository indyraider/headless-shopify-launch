import { NextResponse, type NextRequest } from 'next/server';
import { isEmail, klaviyoConfigured, subscribe } from '@/lib/klaviyo';

export const dynamic = 'force-dynamic';

/* POST { email }. Answers { ok: true } only when Klaviyo accepted the sign-up AND the profile reads back.
   shortcut: no rate limit beyond the honeypot field; add one (for example a per-IP counter) if bots find the form. */
export async function POST(request: NextRequest) {
  if (!klaviyoConfigured()) return NextResponse.json({ error: 'Email sign-up is not configured' }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  if (body.website) return NextResponse.json({ ok: true }); // honeypot: a person never fills this field
  if (!isEmail(body.email)) return NextResponse.json({ error: 'Enter a valid email address' }, { status: 400 });
  try {
    const result = await subscribe(body.email.trim().toLowerCase());
    if (!result.stored) throw new Error('profile did not read back');
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[subscribe]', error);
    return NextResponse.json({ error: 'Could not sign you up. Try again later.' }, { status: 502 });
  }
}
