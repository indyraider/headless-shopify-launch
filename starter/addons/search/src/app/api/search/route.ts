import { NextResponse, type NextRequest } from 'next/server';
import { COLLECTION, typesense, typesenseConfigured } from '@/lib/search/typesense';
import { cleanQuery } from '@/lib/search/transform';

export const dynamic = 'force-dynamic';

/* GET /api/search?q=... Products only. Sold-out products stay in results, marked as such. */
export async function GET(request: NextRequest) {
  const empty = { hits: [] as unknown[], found: 0 };
  const q = cleanQuery(request.nextUrl.searchParams.get('q'));
  /* No query means no results, never "everything". */
  if (!q || !typesenseConfigured()) return NextResponse.json(empty);

  const params = new URLSearchParams({
    q, query_by: 'title,vendor,productType,tags,description', prefix: 'true', num_typos: '2', per_page: '24',
    include_fields: 'id,title,handle,image,price,currency,availableForSale',
  });
  try {
    const res = await typesense(`/collections/${COLLECTION}/documents/search?${params}`, {}, process.env.TYPESENSE_SEARCH_KEY);
    if (!res.ok) throw new Error(`Typesense ${res.status}`);
    const json = await res.json();
    return NextResponse.json({ found: json.found, hits: json.hits.map((h: { document: unknown }) => h.document) });
  } catch (error) {
    /* The detail goes to the log only: a Typesense error carries the cluster host and the query shape. */
    console.error('[search]', error);
    return NextResponse.json({ ...empty, error: 'Search unavailable' });
  }
}
