import type { Metadata } from 'next';

/* A signed-in page has no business in Google. */
export const metadata: Metadata = { title: 'Account', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
