/* Klaviyo email sign-up, server side, with the PRIVATE key. No server-only import so node --test can load it.
   Without a private key a server-side profile sync silently does nothing, so a missing key is an error here, not a skip. */

const API = 'https://a.klaviyo.com/api';
const REVISION = '2025-10-15';

export const klaviyoConfigured = () => Boolean(process.env.KLAVIYO_PRIVATE_KEY && process.env.KLAVIYO_LIST_ID);

export const isEmail = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function subscribeJobBody(listId: string, profileId: string) {
  return {
    data: {
      type: 'profile-subscription-bulk-create-job',
      attributes: {
        custom_source: 'Website sign-up form',
        profiles: { data: [{ type: 'profile', id: profileId, attributes: { subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } }] },
      },
      relationships: { list: { data: { type: 'list', id: listId } } },
    },
  };
}

async function klaviyo(path: string, init: RequestInit = {}) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Klaviyo-API-Key ${process.env.KLAVIYO_PRIVATE_KEY}`,
      revision: REVISION,
      accept: 'application/vnd.api+json',
      'content-type': 'application/vnd.api+json',
    },
    cache: 'no-store',
  });
}

/* Creates or updates the profile, asks Klaviyo to subscribe it to the list, then READS THE PROFILE BACK.
   Klaviyo answers 202 for events it later drops (fake domains such as example.com), so a 2xx is not proof.
   Test with a real-domain address. */
export async function subscribe(email: string): Promise<{ ok: boolean; stored: boolean }> {
  const imp = await klaviyo('/profile-import/', {
    method: 'POST',
    body: JSON.stringify({ data: { type: 'profile', attributes: { email } } }),
  });
  if (!imp.ok) throw new Error(`Klaviyo profile import ${imp.status}`);
  const id = (await imp.json()).data?.id as string | undefined;
  if (!id) throw new Error('Klaviyo returned no profile id');

  const sub = await klaviyo('/profile-subscription-bulk-create-jobs/', {
    method: 'POST',
    body: JSON.stringify(subscribeJobBody(process.env.KLAVIYO_LIST_ID!, id)),
  });
  if (!sub.ok) throw new Error(`Klaviyo subscribe ${sub.status}`);

  const back = await klaviyo(`/profiles/${id}/`);
  return { ok: true, stored: back.ok };
}
