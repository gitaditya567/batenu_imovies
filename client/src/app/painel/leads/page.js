'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import Chip from '@/components/ui/Chip';
import { Alert, Card, EmptyState, Spinner } from '@/components/ui/misc';
import { api } from '@/lib/api';
import { LEAD_CHANNEL, LEAD_STATUS } from '@/lib/constants';
import { formatPhone, onlyDigits } from '@/lib/format';

export default function LeadsPage() {
  const [leads, setLeads] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/me/leads').then((r) => setLeads(r.data)).catch((e) => setError(e.message));
  }, []);

  async function changeStatus(id, status) {
    setLeads((ls) => ls.map((l) => (l._id === id ? { ...l, status } : l)));
    await api(`/me/leads/${id}`, { method: 'PATCH', body: { status } }).catch((e) => setError(e.message));
  }

  const shown = leads?.filter((l) => !filter || l.status === filter) || [];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Contatos</h1>
      <p className="mt-1 text-sm text-mute">Responda rápido: quem retorna em até 1 hora fecha mais negócios.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Chip active={!filter} onClick={() => setFilter('')}>Todos</Chip>
        {Object.entries(LEAD_STATUS).map(([k, v]) => (
          <Chip key={k} active={filter === k} onClick={() => setFilter(k)}>{v}</Chip>
        ))}
      </div>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      <div className="mt-6">
        {!leads ? (
          <Spinner />
        ) : !shown.length ? (
          <EmptyState icon={MessageCircle} title="Nenhum contato aqui" text="Quando alguém pedir informações sobre seus imóveis, aparece nesta lista." />
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-elevated text-left text-xs text-mute">
                <tr>
                  <th className="px-4 py-3 font-semibold">Pessoa</th>
                  <th className="px-4 py-3 font-semibold">Imóvel</th>
                  <th className="px-4 py-3 font-semibold">Canal</th>
                  <th className="px-4 py-3 font-semibold">Recebido</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((l) => (
                  <tr key={l._id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{l.name}</p>
                      <a href={`https://wa.me/55${onlyDigits(l.phone)}`} target="_blank" rel="noopener" className="text-xs font-semibold text-brand-blue">{formatPhone(l.phone)}</a>
                      {l.email && <p className="text-xs text-mute">{l.email}</p>}
                      {l.message && <p className="mt-1 max-w-xs text-xs text-mute">“{l.message}”</p>}
                    </td>
                    <td className="px-4 py-3">{l.property ? <Link href={`/imovel/${l.property.slug}`} className="hover:text-brand-blue">{l.property.title}</Link> : '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {LEAD_CHANNEL[l.channel]}
                      {l.visitDate && <p className="text-xs text-mute">Visita: {new Date(l.visitDate).toLocaleDateString('pt-BR')}</p>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-mute">{new Date(l.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td className="px-4 py-3">
                      <select value={l.status} onChange={(e) => changeStatus(l._id, e.target.value)} className="h-9 rounded-lg border border-line bg-white px-2 text-sm" aria-label="Status do contato">
                        {Object.entries(LEAD_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </div>
  );
}
