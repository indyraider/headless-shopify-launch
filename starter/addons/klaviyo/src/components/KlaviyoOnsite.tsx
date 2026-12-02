import Script from 'next/script';

/* Klaviyo's browser script (site tracking and its own sign-up forms). Optional: add <KlaviyoOnsite /> to
   src/app/layout.tsx. The company ID is public. Renders nothing without it. */
export function KlaviyoOnsite() {
  const id = process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID;
  if (!id) return null;
  return <Script src={`https://static.klaviyo.com/onsite/js/klaviyo.js?company_id=${encodeURIComponent(id)}`} strategy="lazyOnload" />;
}
