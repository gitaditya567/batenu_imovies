'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { Building2, LayoutDashboard, MessageCircle, Plus, Star, User } from 'lucide-react';
import RequireAuth from '@/components/layout/RequireAuth';
import Button from '@/components/ui/Button';
import { Card, EmptyState } from '@/components/ui/misc';
import { useAuth } from '@/context/AuthContext';

const NAV = [
  { href: '/painel', label: 'Visão geral', icon: LayoutDashboard },
  { href: '/painel/imoveis', label: 'Meus imóveis', icon: Building2 },
  { href: '/painel/leads', label: 'Contatos', icon: MessageCircle },
  { href: '/painel/perfil', label: 'Perfil', icon: User },
  { href: '/planos', label: 'Planos', icon: Star },
];

function PlanBox() {
  const { user } = useAuth();
  const active = user.plan?.code && new Date(user.plan.expiresAt) > new Date();
  return (
    <Card className="mt-6 p-4">
      <p className="text-sm font-bold">{active ? 'Plano ativo' : 'Sem plano ativo'}</p>
      <p className="mt-0.5 text-xs text-mute">
        {active ? `Até ${user.plan.listingLimit} anúncios · vence ${new Date(user.plan.expiresAt).toLocaleDateString('pt-BR')}` : 'Contrate um plano para publicar.'}
      </p>
      {!active && <Link href="/planos" className="mt-2 inline-block text-xs font-semibold text-brand-blue">Ver planos</Link>}
    </Card>
  );
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  return (
    <RequireAuth
      roles={['owner', 'broker', 'admin']}
      fallback={
        <div className="container py-16">
          <EmptyState icon={Building2} title="O painel é para quem anuncia" text="Para publicar imóveis, mude sua conta para proprietário." action={<Button href="/anunciar">Quero anunciar</Button>} />
        </div>
      }
    >
      <div className="container grid gap-8 py-8 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Painel">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === '/painel' ? pathname === href : pathname.startsWith(href);
              return (
                <Link key={href} href={href} className={clsx('flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold', active ? 'bg-soft text-brand-blue' : 'text-ink hover:bg-white')}>
                  <Icon className="h-5 w-5" /> {label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden lg:block">
            <PlanBox />
            <Button href="/anunciar" icon={Plus} full className="mt-4">Novo anúncio</Button>
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </RequireAuth>
  );
}
