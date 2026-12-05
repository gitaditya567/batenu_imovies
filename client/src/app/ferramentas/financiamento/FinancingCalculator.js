'use client';

import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/Field';
import Chip from '@/components/ui/Chip';
import { Card } from '@/components/ui/misc';
import { brl, onlyDigits } from '@/lib/format';

/** Price: fixed installment. SAC: fixed amortization, decreasing installments. */
function simulate({ value, down, rate, years, system }) {
  const principal = Math.max(0, value - down);
  const n = years * 12;
  const i = (1 + rate / 100) ** (1 / 12) - 1; // annual effective -> monthly
  if (!principal || !n) return null;
  if (system === 'price') {
    const pmt = i ? (principal * i) / (1 - (1 + i) ** -n) : principal / n;
    return { first: pmt, last: pmt, total: pmt * n, principal };
  }
  const amort = principal / n;
  const first = amort + principal * i;
  const last = amort + amort * i;
  const total = amort * n + i * amort * ((n * (n + 1)) / 2);
  return { first, last, total, principal };
}

export default function FinancingCalculator() {
  const [value, setValue] = useState('800000');
  const [down, setDown] = useState('160000');
  const [rate, setRate] = useState('11.5');
  const [years, setYears] = useState('30');
  const [system, setSystem] = useState('sac');

  const v = Number(value) || 0;
  const d = Number(down) || 0;
  const r = useMemo(() => simulate({ value: v, down: d, rate: Number(String(rate).replace(',', '.')) || 0, years: Number(years) || 0, system }), [v, d, rate, years, system]);
  const downPct = v ? Math.round((d / v) * 100) : 0;

  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <Card className="space-y-5 p-6 md:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Valor do imóvel (R$)" inputMode="numeric" value={value} onChange={(e) => setValue(onlyDigits(e.target.value))} />
          <Input label="Entrada (R$)" hint={`${downPct}% do valor`} inputMode="numeric" value={down} onChange={(e) => setDown(onlyDigits(e.target.value))} error={v && downPct < 20 ? 'A maioria dos bancos pede pelo menos 20% de entrada' : undefined} />
          <Input label="Juros ao ano (%)" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.replace(/[^\d.,]/g, ''))} />
          <Input label="Prazo (anos)" inputMode="numeric" value={years} onChange={(e) => setYears(onlyDigits(e.target.value).slice(0, 2))} />
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold">Sistema de amortização</p>
          <div className="flex gap-2">
            <Chip active={system === 'sac'} onClick={() => setSystem('sac')}>SAC (parcelas decrescentes)</Chip>
            <Chip active={system === 'price'} onClick={() => setSystem('price')}>Price (parcelas fixas)</Chip>
          </div>
        </div>
      </Card>
      <Card className="p-6 shadow-pop md:p-8">
        <p className="text-sm text-mute">{system === 'sac' ? 'Primeira parcela' : 'Parcela mensal'}</p>
        <p className="mt-1 text-4xl font-bold tracking-tight">{r ? brl(r.first) : '—'}</p>
        {r && system === 'sac' && <p className="mt-1 text-sm text-mute">caindo até {brl(r.last)} na última</p>}
        <dl className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
          <div className="flex justify-between"><dt className="text-mute">Valor financiado</dt><dd className="font-semibold">{r ? brl(r.principal) : '—'}</dd></div>
          <div className="flex justify-between"><dt className="text-mute">Total pago ao banco</dt><dd className="font-semibold">{r ? brl(r.total) : '—'}</dd></div>
          <div className="flex justify-between"><dt className="text-mute">Total de juros</dt><dd className="font-semibold">{r ? brl(r.total - r.principal) : '—'}</dd></div>
          <div className="flex justify-between"><dt className="text-mute">Renda mínima sugerida</dt><dd className="font-semibold">{r ? brl(r.first / 0.3) : '—'}</dd></div>
        </dl>
        <p className="mt-4 text-xs text-mute">Renda sugerida considera parcela de até 30% da renda bruta, regra usada pela maioria dos bancos. Não inclui seguros (MIP/DFI) nem taxas.</p>
      </Card>
    </div>
  );
}
