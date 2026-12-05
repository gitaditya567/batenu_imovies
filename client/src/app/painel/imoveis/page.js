'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, Eye, Pause, Pencil, Play, Trash2, CheckCheck } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { Alert, Card, EmptyState, Spinner } from '@/components/ui/misc';
import PropertyImage from '@/components/property/PropertyImage';
import { api } from '@/lib/api';
import { PROPERTY_STATUS } from '@/lib/constants';
import { num, priceLabel } from '@/lib/format';

export default function MyListings() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = () => api('/properties/mine').then((r) => setItems(r.data)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  async function setStatus(p, status) {
    try {
      await api(`/properties/${p._id}/status`, { method: 'PATCH', body: { status } });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove() {
    await api(`/properties/${toDelete._id}`, { method: 'DELETE' });
    setToDelete(null);
    load();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Meus imóveis</h1>
        <Button href="/anunciar">Novo anúncio</Button>
      </div>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {!items ? (
        <Spinner />
      ) : !items.length ? (
        <EmptyState icon={Building2} title="Você ainda não tem anúncios" text="Publique seu primeiro imóvel em poucos minutos." action={<Button href="/anunciar">Anunciar imóvel</Button>} />
      ) : (
        <div className="space-y-3">
          {items.map((p) => {
            const st = PROPERTY_STATUS[p.status];
            const tone = { success: 'success-soft', warning: 'warning', danger: 'danger', neutral: 'neutral', blue: 'soft' }[st.tone];
            return (
              <Card key={p._id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-elevated sm:w-36">
                  <PropertyImage src={p.images?.[0]?.url} alt={p.title} sizes="144px" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={tone}>{st.label}</Badge>
                    {p.featured && <Badge>Destaque</Badge>}
                    {p.code && <span className="text-xs font-medium text-mute">Cód. {p.code}</span>}
                  </div>
                  <Link href={`/imovel/${p.slug}`} className="mt-1.5 block truncate font-bold hover:text-brand-blue">{p.title}</Link>
                  <p className="text-sm text-mute">{priceLabel(p)} · {p.address.neighborhood}, {p.address.city}</p>
                  <p className="mt-1 flex gap-4 text-xs text-mute">
                    <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {num(p.views)} visualizações</span>
                    <span>{num(p.leadsCount)} contatos</span>
                  </p>
                  {p.status === 'rejeitado' && p.rejectionReason && <p className="mt-1.5 text-xs font-medium text-danger">Motivo: {p.rejectionReason}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button href={`/anunciar?editar=${p.code}`} variant="secondary" size="sm" icon={Pencil}>Editar</Button>
                  {p.status === 'ativo' && <Button variant="secondary" size="sm" icon={Pause} onClick={() => setStatus(p, 'pausado')}>Pausar</Button>}
                  {p.status === 'pausado' && <Button variant="secondary" size="sm" icon={Play} onClick={() => setStatus(p, 'ativo')}>Reativar</Button>}
                  {['ativo', 'pausado'].includes(p.status) && <Button variant="secondary" size="sm" icon={CheckCheck} onClick={() => setStatus(p, 'vendido')}>{p.transaction === 'aluguel' ? 'Alugado' : 'Vendido'}</Button>}
                  <Button variant="danger" size="sm" icon={Trash2} onClick={() => setToDelete(p)} aria-label="Excluir" />
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Excluir anúncio?">
        <p className="text-sm text-mute">“{toDelete?.title}” e suas fotos serão apagados. Essa ação não pode ser desfeita.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setToDelete(null)}>Cancelar</Button>
          <Button variant="danger" onClick={remove}>Excluir</Button>
        </div>
      </Modal>
    </div>
  );
}
