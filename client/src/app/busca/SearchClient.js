'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Bell, List, Map as MapIcon, SearchX } from 'lucide-react';
import FiltersBar from '@/components/search/FiltersBar';
import PropertyGrid from '@/components/property/PropertyGrid';
import { MapView } from '@/components/property/maps';
import Button from '@/components/ui/Button';
import Pagination from '@/components/ui/Pagination';
import { Alert, EmptyState, Spinner } from '@/components/ui/misc';
import { api, toQuery } from '@/lib/api';
import { num, typeLabel } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';

const KEYS = ['transaction', 'type', 'q', 'city', 'neighborhood', 'minPrice', 'maxPrice', 'minArea', 'bedrooms', 'bathrooms', 'parking', 'amenities', 'launch', 'sort', 'page', 'bbox'];

export default function SearchClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();

  const filters = useMemo(() => {
    const f = {};
    KEYS.forEach((k) => params.get(k) && (f[k] = params.get(k)));
    if (!f.transaction && !f.type) f.transaction = 'venda';
    return f;
  }, [params]);

  const [result, setResult] = useState({ data: [], pagination: { page: 1, pages: 1, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoverId, setHoverId] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [pendingBbox, setPendingBbox] = useState(null);
  const [alertMsg, setAlertMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api(`/properties${toQuery({ ...filters, limit: 12 })}`)
      .then((r) => !cancelled && setResult(r))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const update = useCallback((next) => router.push(`${pathname}${toQuery(next)}`, { scroll: false }), [router, pathname]);

  async function saveAlert() {
    if (!user) return router.push(`/entrar?next=${encodeURIComponent(`${pathname}${toQuery(filters)}`)}`);
    const { page, bbox, ...rest } = filters; // eslint-disable-line no-unused-vars
    try {
      await api('/me/alerts', { method: 'POST', body: { name: title, filters: rest } });
      setAlertMsg('Alerta criado. Você recebe um e-mail quando surgir um imóvel com esses filtros.');
    } catch (e) {
      setAlertMsg(e.message);
    }
  }

  const where = filters.neighborhood || filters.q || filters.city;
  const kind = filters.type ? `${typeLabel(filters.type.split(',')[0])}s` : 'Imóveis';
  const title = `${filters.launch ? 'Lançamentos' : kind} ${filters.transaction === 'aluguel' ? 'para alugar' : 'à venda'}${where ? ` em ${where}` : ''}`;
  const { pagination } = result;

  return (
    <>
      <FiltersBar filters={filters} onChange={update} />
      <div className="container grid gap-7 pt-6 lg:grid-cols-[minmax(0,1fr)_440px]">
        <div className={showMap ? 'hidden lg:block' : ''}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight md:text-[28px]">{title}</h1>
              <p className="mt-1 text-sm text-mute">{loading ? 'Buscando…' : `${num(pagination.total)} ${pagination.total === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`}</p>
            </div>
            <Button variant="ghost" icon={Bell} onClick={saveAlert}>
              Criar alerta
            </Button>
          </div>
          {alertMsg && <div className="mt-4"><Alert tone="info">{alertMsg}</Alert></div>}
          {filters.bbox && (
            <div className="mt-4 flex items-center gap-3 text-sm">
              <span className="text-mute">Mostrando apenas a área do mapa.</span>
              <button className="font-semibold text-brand-blue" onClick={() => update({ ...filters, bbox: undefined, page: 1 })}>
                Remover limite
              </button>
            </div>
          )}

          <div className="mt-6">
            {error ? (
              <Alert>{error}</Alert>
            ) : loading ? (
              <div className="grid h-64 place-items-center"><Spinner /></div>
            ) : result.data.length ? (
              <PropertyGrid items={result.data} onHover={setHoverId} highlightId={hoverId} cols="sm:grid-cols-2 xl:grid-cols-3" />
            ) : (
              <EmptyState
                icon={SearchX}
                title="Nenhum imóvel com esses filtros"
                text="Tente outro bairro, aumente a faixa de preço ou crie um alerta para ser avisado."
                action={<Button variant="secondary" onClick={() => update({ transaction: filters.transaction })}>Limpar filtros</Button>}
              />
            )}
          </div>
          <div className="mt-8 flex justify-center">
            <Pagination page={pagination.page} pages={pagination.pages} onChange={(page) => update({ ...filters, page })} />
          </div>
        </div>

        <aside className={`${showMap ? 'block' : 'hidden'} lg:block`}>
          <div className="relative h-[calc(100vh-200px)] min-h-[420px] overflow-hidden rounded-2xl border border-line lg:sticky lg:top-[172px]">
            <MapView items={result.data} highlightId={hoverId} onBoundsChange={setPendingBbox} autoFit={!filters.bbox} />
            {pendingBbox && pendingBbox !== filters.bbox && (
              <button onClick={() => update({ ...filters, bbox: pendingBbox, page: 1 })} className="absolute left-1/2 top-4 z-[500] -translate-x-1/2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold shadow-pop">
                Buscar nesta área
              </button>
            )}
          </div>
        </aside>
      </div>

      <button onClick={() => setShowMap((s) => !s)} className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full bg-brand-graphite px-5 py-3 text-sm font-bold text-white shadow-pop lg:hidden">
        {showMap ? <List className="h-4 w-4" /> : <MapIcon className="h-4 w-4" />} {showMap ? 'Ver lista' : 'Ver mapa'}
      </button>
    </>
  );
}
