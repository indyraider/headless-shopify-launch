'use client';

import { useEffect, useState } from 'react';

type Order = { id: string; name: string; processedAt: string; financialStatus: string | null; totalPrice: { amount: string; currencyCode: string } };
type Customer = { firstName: string | null; lastName: string | null; emailAddress: { emailAddress: string } | null; orders: { nodes: Order[] } };

export default function AccountPage() {
  const [state, setState] = useState<'loading' | 'out' | 'in'>('loading');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/api/account/me')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((c) => { setCustomer(c); setState('in'); })
      .catch(() => {
        setFailed(new URLSearchParams(window.location.search).get('error') === 'signin');
        setState('out');
      });
  }, []);

  async function signOut() {
    const { redirectTo } = await (await fetch('/api/auth/logout', { method: 'POST' })).json();
    window.location.href = redirectTo;
  }

  if (state === 'loading') return <main className="mx-auto max-w-5xl px-4 py-12"><p>Loading...</p></main>;
  if (state === 'out' || !customer) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="text-3xl font-semibold">Account</h1>
        {failed && <p className="mt-4 text-sm">Sign-in did not finish. Try again.</p>}
        <a href="/api/auth/login?returnTo=/account" className="mt-6 inline-block border border-black px-4 py-2">Sign in</a>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold">{[customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'Your account'}</h1>
      <p className="mt-1 text-sm text-neutral-600">{customer.emailAddress?.emailAddress}</p>
      <h2 className="mt-8 text-xl">Orders</h2>
      {customer.orders.nodes.length === 0 ? (
        <p className="mt-2 text-neutral-600">No orders yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-neutral-200 border-y border-neutral-200">
          {customer.orders.nodes.map((o) => (
            <li key={o.id} className="flex justify-between py-3 text-sm">
              <span>{o.name} · {new Date(o.processedAt).toLocaleDateString('en-US')}</span>
              <span>{Number(o.totalPrice.amount).toLocaleString('en-US', { style: 'currency', currency: o.totalPrice.currencyCode })}</span>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={signOut} className="mt-8 border border-black px-4 py-2">Sign out</button>
    </main>
  );
}
