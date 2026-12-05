'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Alert } from '@/components/ui/misc';
import { api } from '@/lib/api';
import { brl } from '@/lib/format';
import { SALES_WHATSAPP } from '@/lib/constants';
import { useAuth } from '@/context/AuthContext';

export default function PlansClient({ plans }) {
  const { user } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  async function buy(plan) {
    if (!user) return router.push('/entrar?next=/planos');
    setBusy(plan._id);
    setError('');
    try {
      const { url } = await api('/plans/checkout', { method: 'POST', body: { planId: plan._id } });
      window.location.href = url;
    } catch (e) {
      setError(e.message);
      setBusy(null);
    }
  }

  if (!plans.length) return <div className="mt-8"><Alert tone="info">Os planos estão sendo atualizados. Volte em instantes.</Alert></div>;

  return (
    <>
      {error && <div className="mt-6"><Alert>{error}</Alert></div>}
      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((p) => (
          <div key={p._id} className={clsx('relative flex flex-col rounded-2xl border bg-white p-6', p.highlight ? 'border-2 border-brand-blue shadow-pop' : 'border-line')}>
            {p.highlight && <span className="absolute -top-3 left-6 rounded-md bg-brand-blue px-2.5 py-1 text-xs font-semibold text-white">Mais escolhido</span>}
            <p className="text-xs font-semibold uppercase tracking-wider text-mute">{p.audience === 'owner' ? 'Para proprietários' : 'Para corretores'}</p>
            <h2 className="mt-1 text-xl font-bold">{p.name}</h2>
            <p className="mt-4">
              {p.priceCents != null ? (
                <>
                  <span className="text-3xl font-bold tracking-tight">{brl(p.priceCents / 100).replace(',00', '')}</span>
                  <span className="text-sm text-mute"> {p.durationDays >= 180 ? 'por 6 meses' : '/mês'}</span>
                </>
              ) : (
                <span className="text-2xl font-bold">Sob consulta</span>
              )}
            </p>
            <ul className="my-6 flex-1 space-y-2.5 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {f}</li>
              ))}
            </ul>
            {p.priceCents != null ? (
              <Button full variant={p.highlight ? 'primary' : 'secondary'} loading={busy === p._id} onClick={() => buy(p)}>Contratar</Button>
            ) : (
              <Button
                full
                variant={p.highlight ? 'primary' : 'secondary'}
                href={`https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(`Olá! Quero saber mais sobre o plano ${p.name} da Bateu.`)}`}
                target="_blank"
                rel="noopener"
              >
                Falar com vendas
              </Button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
