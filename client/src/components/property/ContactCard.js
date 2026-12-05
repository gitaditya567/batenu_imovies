'use client';

import { useState } from 'react';
import { CalendarDays, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Card } from '@/components/ui/misc';
import LeadModal from './LeadModal';
import { api } from '@/lib/api';
import { brl, formatPhone, onlyDigits, priceLabel } from '@/lib/format';

export default function ContactCard({ property: p }) {
  const [modal, setModal] = useState(null);
  const [showPhone, setShowPhone] = useState(false);
  const owner = p.owner || {};
  const phone = onlyDigits(owner.phone);
  const waText = encodeURIComponent(`Olá, ${owner.name?.split(' ')[0] || ''}! Vi o anúncio "${p.title}" na Bateu e gostaria de mais informações.`);

  // WhatsApp/phone clicks are counted (not stored as leads) so the owner sees real interest in the dashboard.
  const track = (channel) => api(`/properties/${p._id}/contact`, { method: 'POST', body: { channel } }).catch(() => {});

  return (
    <div className="space-y-4 lg:sticky lg:top-[108px]">
      <Card className="p-6 shadow-pop">
        <p className="text-sm text-mute">{p.transaction === 'aluguel' ? 'Aluguel' : 'Valor de venda'}</p>
        <p className="mt-1 text-[32px] font-bold leading-tight tracking-tight">{priceLabel(p)}</p>
        <dl className="mt-4 space-y-2 text-sm">
          {p.condoFee > 0 && <Row k="Condomínio" v={`${brl(p.condoFee)}/mês`} />}
          {p.iptu > 0 && <Row k="IPTU" v={`${brl(p.iptu)}/mês`} />}
          {p.pricePerSqm && <Row k="Preço por m²" v={brl(p.pricePerSqm)} />}
        </dl>
        <div className="mt-5 space-y-2.5 border-t border-line pt-5">
          {phone ? (
            <Button href={`https://wa.me/55${phone}?text=${waText}`} target="_blank" rel="noopener" full icon={MessageCircle} onClick={() => track('whatsapp')}>
              Conversar no WhatsApp
            </Button>
          ) : (
            <Button full icon={MessageCircle} onClick={() => setModal('formulario')}>
              Enviar mensagem
            </Button>
          )}
          {phone && (
            <Button
              variant="secondary"
              full
              icon={Phone}
              onClick={() => {
                if (!showPhone) track('telefone');
                setShowPhone(true);
              }}
            >
              {showPhone ? formatPhone(phone) : 'Ver telefone'}
            </Button>
          )}
          <Button variant="outline" full icon={CalendarDays} onClick={() => setModal('visita')}>
            Agendar visita
          </Button>
        </div>
      </Card>

      <Card className="flex items-center gap-4 p-5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-graphite font-bold text-white">
          {(owner.name || 'B').split(' ').map((s) => s[0]).slice(0, 2).join('')}
        </span>
        <div className="min-w-0">
          <p className="truncate font-bold">{owner.name}</p>
          <p className="text-sm text-mute">
            {owner.role === 'broker' ? `Corretor(a)${owner.creci ? ` · CRECI ${owner.creci}` : ''}` : 'Proprietário'}
          </p>
          {owner.agency && <p className="text-sm font-semibold text-brand-blue">{owner.agency}</p>}
        </div>
      </Card>

      <div className="flex gap-3 rounded-2xl bg-soft p-4 text-sm">
        <ShieldCheck className="h-5 w-5 shrink-0 text-brand-blue" />
        <p>Anúncio revisado pela equipe Bateu. Nunca faça pagamentos antes de visitar o imóvel.</p>
      </div>

      <LeadModal open={!!modal} channel={modal || 'formulario'} onClose={() => setModal(null)} property={p} />
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-mute">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
