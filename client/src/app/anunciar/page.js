import { Suspense } from 'react';
import ListingWizard from './ListingWizard';
import { PageLoader } from '@/components/ui/misc';

export const metadata = { title: 'Anunciar imóvel', robots: { index: false } };

export default function PostPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ListingWizard />
    </Suspense>
  );
}
