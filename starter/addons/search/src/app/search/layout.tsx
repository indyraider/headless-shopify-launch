import type { Metadata } from 'next';

/* Search result pages are endless and thin; keep them out of Google. */
export const metadata: Metadata = { title: 'Search', robots: { index: false, follow: true } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
