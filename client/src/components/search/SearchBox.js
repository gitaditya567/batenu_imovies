'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import clsx from 'clsx';
import { Search } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { PRICE_OPTIONS, PROPERTY_TYPES } from '@/lib/constants';
import { brl } from '@/lib/format';
import { toQuery } from '@/lib/api';

const TABS = [
  { key: 'venda', label: 'Comprar', params: { transaction: 'venda' } },
  { key: 'aluguel', label: 'Alugar', params: { transaction: 'aluguel' } },
  { key: 'lanc', label: 'Lançamentos', params: { transaction: 'venda', launch: 'true' } },
  { key: 'comercial', label: 'Comercial', params: { type: 'comercial' } },
  { key: 'terreno', label: 'Terrenos', params: { type: 'terreno', transaction: 'venda' } },
];

const POPULAR = ['Pinheiros', 'Moema', 'Vila Mariana', 'Perdizes'];
const selectCls = 'h-12 w-full min-w-0 rounded-xl border border-line bg-white px-3 text-[15px] focus:border-brand-blue focus:outline-none';

export default function SearchBox() {
  const router = useRouter();
  const [tab, setTab] = useState('venda');
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const current = TABS.find((t) => t.key === tab);
  const prices = PRICE_OPTIONS[current.params.transaction === 'aluguel' ? 'aluguel' : 'venda'];

  const go = (extra = {}) => router.push(`/busca${toQuery({ ...current.params, type: type || current.params.type, q, maxPrice, ...extra })}`);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
        className="overflow-hidden rounded-2xl bg-white shadow-pop"
        role="search"
      >
        <div className="flex gap-6 overflow-x-auto border-b border-line px-6 pt-4" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => {
                setTab(t.key);
                setMaxPrice('');
              }}
              className={clsx('whitespace-nowrap border-b-[3px] pb-3 text-[13px] font-semibold transition-colors', tab === t.key ? 'border-brand-blue text-brand-blue' : 'border-transparent text-mute hover:text-ink')}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-[170px_minmax(0,1fr)_185px_auto]">
          <select className={selectCls} value={type} onChange={(e) => setType(e.target.value)} aria-label="Tipo de imóvel">
            <option value="">Todos os tipos</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <label className="relative">
            <span className="sr-only">Bairro, cidade ou rua</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-mute" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Bairro, cidade, rua ou código" className={clsx(selectCls, 'w-full pl-11')} />
          </label>
          <select className={selectCls} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Preço máximo">
            <option value="">Qualquer preço</option>
            {prices.map((p) => (
              <option key={p} value={p}>
                Até {brl(p)}
                {current.params.transaction === 'aluguel' ? '/mês' : ''}
              </option>
            ))}
          </select>
          <Button type="submit" icon={Search}>
            Buscar
          </Button>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-mute">Buscas populares:</span>
        {POPULAR.map((n) => (
          <Chip key={n} onClick={() => go({ q: n })}>
            {n}
          </Chip>
        ))}
      </div>
    </div>
  );
}
