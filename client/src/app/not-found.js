import { SearchX } from 'lucide-react';
import Button from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/misc';

export default function NotFound() {
  return (
    <div className="container py-20">
      <EmptyState icon={SearchX} title="Página não encontrada" text="O endereço pode ter mudado ou o anúncio foi removido." action={<Button href="/busca">Buscar imóveis</Button>} />
    </div>
  );
}
