import { notFound, permanentRedirect } from 'next/navigation';
import { CollectionView, collectionMetadata, parsePage } from '@/components/CollectionView';

type Props = { params: Promise<{ handle: string; n: string }> };

export async function generateMetadata({ params }: Props) {
  const { handle, n } = await params;
  const page = parsePage(n);
  return page ? collectionMetadata(handle, page) : {};
}

export default async function Page({ params }: Props) {
  const { handle, n } = await params;
  const page = parsePage(n);
  if (!page) notFound();
  /* Page 1 has one address only: the collection itself. */
  if (page === 1) permanentRedirect(`/collections/${handle}`);
  return <CollectionView handle={handle} page={page} />;
}
