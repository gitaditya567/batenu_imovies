'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { Heart, Home, Plus, Search, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function MobileTabBar() {
  const pathname = usePathname();
  const { user, isSeller } = useAuth();
  const tabs = [
    { href: '/', label: 'Início', icon: Home },
    { href: '/busca', label: 'Buscar', icon: Search },
    { href: '/anunciar', label: 'Anunciar', icon: Plus, cta: true },
    { href: '/favoritos', label: 'Favoritos', icon: Heart },
    { href: user ? (isSeller ? '/painel' : '/favoritos') : '/entrar', label: user ? 'Conta' : 'Entrar', icon: User },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-line bg-white px-2 pb-[calc(8px+env(safe-area-inset-bottom))] pt-2 md:hidden" aria-label="Navegação">
      {tabs.map(({ href, label, icon: Icon, cta }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href.split('?')[0]);
        return (
          <Link key={label} href={href} className={clsx('flex min-w-14 flex-col items-center gap-1 text-[11px] font-semibold', active ? 'text-brand-blue' : 'text-mute')}>
            {cta ? (
              <span className="grid h-7 w-10 place-items-center rounded-lg bg-brand-blue text-white">
                <Icon className="h-5 w-5" />
              </span>
            ) : (
              <Icon className="h-[22px] w-[22px]" />
            )}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
