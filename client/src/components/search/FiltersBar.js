'use client';

import { useEffect, useState } from 'react';
import { SlidersHorizontal, Search } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Chip from '@/components/ui/Chip';
import { Checkbox, Input } from '@/components/ui/Field';
import { AMENITIES, PRICE_OPTIONS, PROPERTY_TYPES, SORTS } from '@/lib/constants';
import { brl } from '@/lib/format';

const sel = 'h-12 rounded-xl border border-line bg-white px-3 text-[15px] focus:border-brand-blue focus:outline-none';

export default function FiltersBar({ filters, onChange }) {
  const [q, setQ] = useState(filters.q || '');
  const [more, setMore] = useState(false);
  const [draft, setDraft] = useState(filters);
  useEffect(() => setQ(filters.q || ''), [filters.q]);
  useEffect(() => setDraft(filters), [filters, more]);

  const tx = filters.transaction || 'venda';
  const set = (patch) => onChange({ ...filters, ...patch, page: 1 });
  const amen = (draft.amenities || '').split(',').filter(Boolean);
  const toggleAmen = (a) => setDraft((d) => ({ ...d, amenities: (amen.includes(a) ? amen.filter((x) => x !== a) : [...amen, a]).join(',') }));

  return (
    <div className="sticky top-[88px] z-30 border-b border-line bg-white">
      <div className="container flex flex-wrap items-center gap-2.5 py-3.5">
        <form
          className="relative min-w-[220px] flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            set({ q });
          }}
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-mute" />
          <input value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => q !== (filters.q || '') && set({ q })} placeholder="Bairro, cidade ou rua" aria-label="Bairro, cidade ou rua" className={`${sel} w-full pl-11`} />
        </form>
        <select className={sel} value={tx} onChange={(e) => set({ transaction: e.target.value, maxPrice: '' })} aria-label="Negócio">
          <option value="venda">Comprar</option>
          <option value="aluguel">Alugar</option>
        </select>
        <select className={sel} value={filters.type || ''} onChange={(e) => set({ type: e.target.value })} aria-label="Tipo">
          <option value="">Todos os tipos</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <select className={sel} value={filters.maxPrice || ''} onChange={(e) => set({ maxPrice: e.target.value })} aria-label="Preço máximo">
          <option value="">Qualquer preço</option>
          {PRICE_OPTIONS[tx].map((p) => (
            <option key={p} value={p}>
              Até {brl(p)}
            </option>
          ))}
        </select>
        <select className={sel} value={filters.bedrooms || ''} onChange={(e) => set({ bedrooms: e.target.value })} aria-label="Quartos">
          <option value="">Quartos</option>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n}+ quartos
            </option>
          ))}
        </select>
        <Button variant="secondary" icon={SlidersHorizontal} onClick={() => setMore(true)}>
          Mais filtros
        </Button>
        <select className={`${sel} ml-auto`} value={filters.sort || 'relevance'} onChange={(e) => set({ sort: e.target.value })} aria-label="Ordenar por">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <Modal open={more} onClose={() => setMore(false)} title="Mais filtros" size="lg">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Preço mínimo (R$)" inputMode="numeric" value={draft.minPrice || ''} onChange={(e) => setDraft({ ...draft, minPrice: e.target.value.replace(/\D/g, '') })} />
            <Input label="Preço máximo (R$)" inputMode="numeric" value={draft.maxPrice || ''} onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value.replace(/\D/g, '') })} />
            <Input label="Área mínima (m²)" inputMode="numeric" value={draft.minArea || ''} onChange={(e) => setDraft({ ...draft, minArea: e.target.value.replace(/\D/g, '') })} />
          </div>
          {[
            ['bathrooms', 'Banheiros'],
            ['parking', 'Vagas'],
          ].map(([k, label]) => (
            <div key={k}>
              <p className="mb-2 text-[13px] font-semibold">{label}</p>
              <div className="flex flex-wrap gap-2">
                {['', '1', '2', '3', '4'].map((n) => (
                  <Chip key={n} active={(draft[k] || '') === n} onClick={() => setDraft({ ...draft, [k]: n })}>
                    {n ? `${n}+` : 'Qualquer'}
                  </Chip>
                ))}
              </div>
            </div>
          ))}
          <div>
            <p className="mb-2 text-[13px] font-semibold">Comodidades</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {AMENITIES.map((a) => (
                <Checkbox key={a} label={a} checked={amen.includes(a)} onChange={() => toggleAmen(a)} />
              ))}
            </div>
          </div>
          <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5">
            <Button variant="ghost" onClick={() => setDraft({ transaction: tx })}>
              Limpar
            </Button>
            <Button
              onClick={() => {
                onChange({ ...draft, page: 1 });
                setMore(false);
              }}
            >
              Ver imóveis
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
