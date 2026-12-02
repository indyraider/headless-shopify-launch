'use client';
import Script from 'next/script';
import { useSyncExternalStore } from 'react';
import { isPublicHost } from '@/lib/host';
import { isMeasurementId } from '@/lib/analytics';

/* Google Analytics 4. Renders nothing without a valid measurement ID, and nothing on preview or
   local hosts, so test visits never reach the numbers. The host is read in the browser on
   purpose: reading it on the server (headers()) would make every page render per request and
   switch off the static pages and their caching. */
const ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

const noSubscribe = () => () => {};

export function Analytics() {
  /* The server and the first client render say "not live", so the HTML matches; the browser then answers for its own host. */
  const live = useSyncExternalStore(noSubscribe, () => isPublicHost(location.host, process.env.NEXT_PUBLIC_SITE_URL), () => false);
  if (!live || !isMeasurementId(ID)) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${ID}`} strategy="lazyOnload" />
      <Script id="ga4-config" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ID}');`}
      </Script>
    </>
  );
}
