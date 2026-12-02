import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { revalidateTag } from 'next/cache';
import { SANITY_TAG } from '@/lib/sanity/tag';

/* Sanity calls this when an editor publishes. ONE webhook drops every cached read.
   Setup, once, in Sanity > API > Webhooks:
     URL         https://<site>/api/revalidate/sanity
     Trigger     Create, Update, Delete
     Filter      _type in ["page", "post"]     (a NEW content type must be added here, or it waits a day)
     Projection  {"content": true}
     HTTP header sanity-webhook-secret: <SANITY_WEBHOOK_SECRET>
   The path is exempt from the preview password in src/lib/preview-exempt.ts; the secret check is what protects it. */

export const dynamic = 'force-dynamic';

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(request: NextRequest) {
  const expected = process.env.SANITY_WEBHOOK_SECRET;
  /* Fail closed: an unset secret must not mean "anyone may empty the cache". */
  if (!expected) return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  if (!same(request.headers.get('sanity-webhook-secret') ?? '', expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // expire: 0 so the next load is fresh; 'max' would serve the stale page once more.
  revalidateTag(SANITY_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: SANITY_TAG });
}

/* Sanity's webhook screen sends a test GET; answer it so a working URL looks different from a wrong one. */
export function GET() {
  return NextResponse.json({ ok: true });
}
