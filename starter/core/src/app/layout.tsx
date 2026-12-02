import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { JsonLd } from '@/components/JsonLd';
import { organizationJsonLd } from '@/lib/jsonld';
import { isIndexable, shareMeta, siteUrl } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  /* No path: pages without their own share card must not claim the home page's address. */
  ...shareMeta({ siteName: SITE.name, title: SITE.name, description: SITE.description, image: SITE.shareImage || undefined }),
  /* Noindex until launch day (NEXT_PUBLIC_ALLOW_INDEXING=true). */
  robots: isIndexable() ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-neutral-200">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="font-semibold">{SITE.name}</Link>
            <ul className="flex gap-6 text-sm">
              {SITE.nav.map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </nav>
        </header>
        {children}
        <JsonLd data={organizationJsonLd(SITE.name, siteUrl())} />
      </body>
    </html>
  );
}
