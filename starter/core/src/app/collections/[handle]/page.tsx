import { CollectionView, collectionMetadata } from '@/components/CollectionView';

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props) {
  return collectionMetadata((await params).handle, 1);
}

export default async function Page({ params }: Props) {
  return <CollectionView handle={(await params).handle} page={1} />;
}
