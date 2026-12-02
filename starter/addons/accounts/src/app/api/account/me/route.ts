import { NextResponse } from 'next/server';
import { customerFetch, ensureFresh } from '@/lib/customer/shopify';
import { getSession, setSession } from '@/lib/customer/session';

export const dynamic = 'force-dynamic';

const QUERY = `{
  customer {
    firstName lastName emailAddress { emailAddress }
    orders(first: 10, sortKey: PROCESSED_AT, reverse: true) {
      nodes { id name processedAt financialStatus totalPrice { amount currencyCode } }
    }
  }
}`;

/* The signed-in customer and their latest orders. Every account route does these three steps: read the cookie,
   refresh if aged out, save the rotated refresh token. Skipping the save signs the customer out on their next click. */
export async function GET() {
  const existing = await getSession();
  if (!existing) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  try {
    const session = await ensureFresh(existing);
    if (session !== existing) await setSession(session);
    const data = await customerFetch<{ customer: unknown }>(session, QUERY);
    return NextResponse.json(data.customer);
  } catch (error) {
    /* A failed refresh means Shopify ended the session. 401 so the page shows the sign-in prompt. */
    console.error('[account/me]', error);
    return NextResponse.json({ error: 'Session expired' }, { status: 401 });
  }
}
