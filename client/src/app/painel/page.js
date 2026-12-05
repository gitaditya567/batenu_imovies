'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Building2, Eye, MessageCircle, MousePointerClick } from 'lucide-react';
import { Alert, Card, IconBox, Spinner } from '@/components/ui/misc';
import Badge from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { LEAD_CHANNEL, LEAD_STATUS } from '@/lib/constants';
import { num, timeAgo } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';

const ViewsChart = dynamic(() => import('@/components/dashboard/ViewsChart'), { ssr: false, loading: () => <div className="h-60" /> });

function Kpi({ icon, label, value, change }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-mute">{label}</span>
        <IconBox icon={icon} className="h-9 w-9 [&_svg]:h-[18px] [&_svg]:w-[18px]" />
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      {change !== undefined && change !== null && (
        <p className={`mt-1 text-xs font-semibold ${change >= 0 ? 'text-success' : 'text-warning'}`}>
          {change >= 0 ? '+' : ''}
          {change}% vs. 30 dias anteriores
        </p>
      )}
    </Card>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/me/stats'), api('/me/leads')])
      .then(([s, l]) => {
        setStats(s.data);
        setLeads(l.data.slice(0, 5));
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!stats) return <Spinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Olá, {user.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-mute">Como seus anúncios foram nos últimos 30 dias.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Building2} label="Anúncios ativos" value={num(stats.activeListings)} />
        <Kpi icon={Eye} label="Visualizações" value={num(stats.views30d)} change={stats.viewsChange} />
        <Kpi icon={MessageCircle} label="Contatos recebidos" value={num(stats.leads30d)} change={stats.leadsChange} />
        <Kpi icon={MousePointerClick} label="Taxa de contato" value={`${String(stats.contactRate).replace('.', ',')}%`} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="p-6">
          <h2 className="font-bold">Visualizações por semana</h2>
          <div className="mt-4">{stats.weeklyViews.length ? <ViewsChart data={stats.weeklyViews} /> : <p className="py-16 text-center text-sm text-mute">Os números aparecem assim que seus anúncios receberem visitas.</p>}</div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Contatos recentes</h2>
            <Link href="/painel/leads" className="text-sm font-semibold text-brand-blue">Ver todos</Link>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {leads.length ? (
              leads.map((l) => (
                <li key={l._id} className="flex items-center gap-3 py-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-elevated text-xs font-bold">{l.name.split(' ').map((s) => s[0]).slice(0, 2).join('')}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{l.name}</p>
                    <p className="truncate text-xs text-mute">{l.property?.title} · {LEAD_CHANNEL[l.channel]}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-mute">{timeAgo(l.createdAt)}</p>
                    {l.status === 'novo' && <Badge tone="success" className="mt-1">{LEAD_STATUS.novo}</Badge>}
                  </div>
                </li>
              ))
            ) : (
              <li className="py-10 text-center text-sm text-mute">Nenhum contato ainda.</li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
