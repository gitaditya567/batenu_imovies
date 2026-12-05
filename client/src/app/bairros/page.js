import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Card, EmptyState } from '@/components/ui/misc';
import { apiSafe } from '@/lib/api';
import { brl, num } from '@/lib/format';

export const metadata = { title: 'Preço do m² por bairro', description: 'Compare o preço médio do metro quadrado e a oferta de imóveis por bairro.' };

export default async function NeighborhoodsPage() {
  const { data } = await apiSafe('/localities?limit=60', { data: [] }, 600);
  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Preço do m² por bairro</h1>
      <p className="mt-2 max-w-2xl text-mute">Valor médio pedido nos anúncios de venda ativos na Bateu. Use como referência — o preço final depende de cada imóvel.</p>
      {data.length ? (
        <Card className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-elevated text-left text-xs text-mute">
              <tr>
                <th className="px-5 py-3 font-semibold">Bairro</th>
                <th className="px-5 py-3 font-semibold">Cidade</th>
                <th className="px-5 py-3 text-right font-semibold">Preço médio do m²</th>
                <th className="px-5 py-3 text-right font-semibold">Imóveis à venda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((l) => (
                <tr key={`${l.city}-${l.neighborhood}`}>
                  <td className="px-5 py-3.5 font-semibold">
                    <Link href={`/busca?transaction=venda&neighborhood=${encodeURIComponent(l.neighborhood)}&city=${encodeURIComponent(l.city)}`} className="hover:text-brand-blue">{l.neighborhood}</Link>
                  </td>
                  <td className="px-5 py-3.5 text-mute">{l.city}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold">{brl(l.avgPricePerSqm)}</td>
                  <td className="px-5 py-3.5 text-right">{num(l.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="mt-8"><EmptyState icon={MapPin} title="Ainda sem dados suficientes" text="Os valores aparecem conforme os anúncios de venda são publicados." /></div>
      )}
    </div>
  );
}
