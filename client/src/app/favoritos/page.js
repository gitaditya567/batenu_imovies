'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, Heart, Trash2 } from 'lucide-react';
import RequireAuth from '@/components/layout/RequireAuth';
import PropertyGrid from '@/components/property/PropertyGrid';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { Card, EmptyState, Spinner } from '@/components/ui/misc';
import { api, toQuery } from '@/lib/api';
import { brl, typeLabel } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';

function describe(f) {
  return [
    f.transaction === 'aluguel' ? 'Alugar' : 'Comprar',
    f.type && typeLabel(f.type),
    f.neighborhood || f.q || f.city,
    f.maxPrice && `até ${brl(Number(f.maxPrice))}`,
    f.bedrooms && `${f.bedrooms}+ quartos`,
  ].filter(Boolean).join(' · ');
}

function Favorites() {
  const { favoriteIds } = useAuth();
  const [tab, setTab] = useState('favoritos');
  const [favs, setFavs] = useState(null);
  const [alerts, setAlerts] = useState(null);

  useEffect(() => {
    api('/me/favorites').then((r) => setFavs(r.data)).catch(() => setFavs([]));
    api('/me/alerts').then((r) => setAlerts(r.data)).catch(() => setAlerts([]));
  }, []);

  const visible = favs?.filter((p) => favoriteIds.has(String(p._id))) || [];
  const removeAlert = async (id) => {
    await api(`/me/alerts/${id}`, { method: 'DELETE' });
    setAlerts((a) => a.filter((x) => x._id !== id));
  };

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold tracking-tight">Seus imóveis salvos</h1>
      <div className="mt-6 flex gap-2">
        <Chip active={tab === 'favoritos'} onClick={() => setTab('favoritos')}><Heart className="h-4 w-4" /> Favoritos {favs && `(${visible.length})`}</Chip>
        <Chip active={tab === 'alertas'} onClick={() => setTab('alertas')}><Bell className="h-4 w-4" /> Alertas {alerts && `(${alerts.length})`}</Chip>
      </div>
      <div className="mt-8">
        {tab === 'favoritos' &&
          (!favs ? <Spinner /> : visible.length ? <PropertyGrid items={visible} /> : (
            <EmptyState icon={Heart} title="Nenhum favorito ainda" text="Toque no coração de um anúncio para guardar e comparar depois." action={<Button href="/busca">Buscar imóveis</Button>} />
          ))}
        {tab === 'alertas' &&
          (!alerts ? <Spinner /> : alerts.length ? (
            <div className="space-y-3">
              {alerts.map((a) => (
                <Card key={a._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-bold">{a.name || 'Busca salva'}</p>
                    <p className="text-sm text-mute">{describe(a.filters)} · aviso {a.frequency === 'weekly' ? 'semanal' : a.frequency === 'instant' ? 'imediato' : 'diário'}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button href={`/busca${toQuery(a.filters)}`} variant="secondary" size="sm">Ver imóveis</Button>
                    <Button variant="danger" size="sm" icon={Trash2} onClick={() => removeAlert(a._id)}>Apagar</Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState icon={Bell} title="Nenhum alerta criado" text={<>Faça uma busca e clique em <b>Criar alerta</b> para ser avisado de imóveis novos.</>} action={<Link href="/busca" className="font-semibold text-brand-blue">Ir para a busca</Link>} />
          ))}
      </div>
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <RequireAuth>
      <Favorites />
    </RequireAuth>
  );
}
