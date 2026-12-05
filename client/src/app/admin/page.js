'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Flag, Star, X } from 'lucide-react';
import RequireAuth from '@/components/layout/RequireAuth';
import PropertyImage from '@/components/property/PropertyImage';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Modal from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Field';
import { Alert, Card, EmptyState, Spinner } from '@/components/ui/misc';
import { api } from '@/lib/api';
import { PROPERTY_STATUS } from '@/lib/constants';
import { num, priceLabel, typeLabel } from '@/lib/format';

const REPORT_REASON = { fraude: 'Suspeita de golpe', vendido: 'Já vendido/alugado', preco_errado: 'Dados errados', fotos: 'Fotos erradas', outro: 'Outro' };

function Admin() {
  const [overview, setOverview] = useState(null);
  const [status, setStatus] = useState('pendente');
  const [items, setItems] = useState(null);
  const [reports, setReports] = useState([]);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setItems(null);
    api('/admin/overview').then((r) => setOverview(r.data)).catch((e) => setError(e.message));
    api(`/admin/properties?status=${status}`).then((r) => setItems(r.data)).catch((e) => setError(e.message));
    api('/admin/reports').then((r) => setReports(r.data)).catch(() => {});
  }, [status]);
  useEffect(load, [load]);

  async function act(id, body) {
    try {
      await api(`/admin/properties/${id}`, { method: 'PATCH', body });
      setRejecting(null);
      setReason('');
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold tracking-tight">Administração</h1>
      {overview && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {[['Usuários', overview.users], ['Anúncios ativos', overview.active], ['Aguardando revisão', overview.pending], ['Contatos (30 dias)', overview.leads30d], ['Denúncias abertas', overview.openReports]].map(([l, v]) => (
            <Card key={l} className="p-5">
              <p className="text-[13px] font-semibold text-mute">{l}</p>
              <p className="mt-1 text-3xl font-bold">{num(v)}</p>
            </Card>
          ))}
        </div>
      )}
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Moderação de anúncios</h2>
        <div className="flex flex-wrap gap-2">
          {['pendente', 'ativo', 'rejeitado', 'pausado'].map((s) => (
            <Chip key={s} active={status === s} onClick={() => setStatus(s)}>{PROPERTY_STATUS[s].label}</Chip>
          ))}
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {!items ? (
          <Spinner />
        ) : !items.length ? (
          <EmptyState icon={Check} title="Nada por aqui" text="Nenhum anúncio com esse status." />
        ) : (
          items.map((p) => (
            <Card key={p._id} className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-elevated md:w-36">
                <PropertyImage src={p.images?.[0]?.url} alt={p.title} sizes="144px" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/imovel/${p.slug}`} target="_blank" className="font-bold hover:text-brand-blue">{p.title}</Link>
                <p className="text-sm text-mute">{typeLabel(p.type)} · {priceLabel(p)} · {p.area} m² · {p.address.neighborhood}, {p.address.city}</p>
                <p className="text-xs text-mute">Anunciante: {p.owner?.name} ({p.owner?.email}) · {p.images.length} fotos</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status !== 'ativo' && <Button size="sm" icon={Check} onClick={() => act(p._id, { action: 'approve' })}>Aprovar</Button>}
                {p.status !== 'rejeitado' && <Button size="sm" variant="danger" icon={X} onClick={() => setRejecting(p)}>Recusar</Button>}
                {p.status === 'ativo' && (
                  <Button size="sm" variant="secondary" icon={Star} onClick={() => act(p._id, { featured: !p.featured })}>{p.featured ? 'Tirar destaque' : 'Destacar'}</Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      <h2 className="mt-12 text-xl font-bold">Denúncias</h2>
      <div className="mt-5 space-y-3">
        {reports.length ? (
          reports.map((r) => (
            <Card key={r._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="flex items-center gap-2 font-semibold"><Flag className="h-4 w-4 text-danger" /> {REPORT_REASON[r.reason]}</p>
                <p className="text-sm text-mute">{r.property ? <Link href={`/imovel/${r.property.slug}`} target="_blank" className="hover:text-brand-blue">{r.property.title}</Link> : 'Anúncio removido'}{r.comment && ` — “${r.comment}”`}</p>
              </div>
              <Button size="sm" variant="secondary" onClick={async () => { await api(`/admin/reports/${r._id}/resolve`, { method: 'PATCH' }); load(); }}>Marcar como resolvida</Button>
            </Card>
          ))
        ) : (
          <p className="text-sm text-mute">Nenhuma denúncia aberta.</p>
        )}
      </div>

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Recusar anúncio">
        <p className="mb-4 text-sm text-mute">O anunciante verá o motivo no painel e poderá corrigir.</p>
        <Textarea label="Motivo" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ex: as fotos estão com marca d'água de outro site." />
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setRejecting(null)}>Cancelar</Button>
          <Button variant="danger" disabled={!reason.trim()} onClick={() => act(rejecting._id, { action: 'reject', reason })}>Recusar</Button>
        </div>
      </Modal>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RequireAuth roles={['admin']} fallback={<div className="container py-16"><Alert>Acesso restrito à equipe Bateu.</Alert></div>}>
      <Admin />
    </RequireAuth>
  );
}
