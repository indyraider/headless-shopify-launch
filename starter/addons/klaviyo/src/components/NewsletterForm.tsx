'use client';

import { useState } from 'react';

/* Put <NewsletterForm /> in the footer or on any page. */
export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    const website = new FormData(e.currentTarget).get('website');
    const res = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, website }) });
    const json = await res.json().catch(() => ({}));
    setState(res.ok ? 'done' : 'error');
    setMessage(res.ok ? 'You are on the list.' : json.error ?? 'Something went wrong.');
  }

  if (state === 'done') return <p className="text-sm">{message}</p>;
  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input id="newsletter-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="border border-neutral-300 px-3 py-2 text-sm" />
      {/* Honeypot: hidden from people, filled in by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={state === 'sending'} className="border border-black px-4 py-2 text-sm">{state === 'sending' ? 'Sending...' : 'Sign up'}</button>
      {state === 'error' && <p className="w-full text-sm text-red-700" role="alert">{message}</p>}
    </form>
  );
}
