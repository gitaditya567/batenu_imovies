import { Suspense } from 'react';
import SearchClient from './SearchClient';
import { PageLoader } from '@/components/ui/misc';

export const metadata = { title: 'Buscar imóveis', description: 'Filtre por bairro, preço, quartos e veja os imóveis no mapa.' };

export default function SearchPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SearchClient />
    </Suspense>
  );
}
