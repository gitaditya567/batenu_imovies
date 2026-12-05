'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Heart, LayoutDashboard, LogOut, Menu, Plus, ShieldCheck, User, X } from 'lucide-react';
import Logo from './Logo';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

const NAV = [
  { href: '/busca?transaction=venda', label: 'Comprar', match: 'venda' },
  { href: '/busca?transaction=aluguel', label: 'Alugar', match: 'aluguel' },
  { href: '/busca?transaction=venda&launch=true', label: 'Lançamentos' },
  { href: '/bairros', label: 'Bairros' },
  { href: '/ferramentas/financiamento', label: 'Financiamento' },
  { href: '/planos', label: 'Para anunciantes' },
];

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const seller = ['owner', 'broker', 'admin'].includes(user.role);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex h-12 items-center gap-2 rounded-xl border border-line bg-white pl-1.5 pr-3 font-semibold" aria-expanded={open}>
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-graphite text-sm font-bold text-white">{user.name.split(' ').map((s) => s[0]).slice(0, 2).join('')}</span>
        <span className="hidden text-sm lg:inline">{user.name.split(' ')[0]}</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-line bg-white p-2 shadow-pop" onClick={() => setOpen(false)}>
          {seller && <MenuLink href="/painel" icon={LayoutDashboard}>Painel</MenuLink>}
          {user.role === 'admin' && <MenuLink href="/admin" icon={ShieldCheck}>Administração</MenuLink>}
          <MenuLink href="/favoritos" icon={Heart}>Favoritos e alertas</MenuLink>
          {seller && <MenuLink href="/painel/perfil" icon={User}>Meu perfil</MenuLink>}
          <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-danger hover:bg-elevated">
            <LogOut className="h-[18px] w-[18px]" /> Sair
          </button>
        </div>
      )}
    </div>
  );
}

function MenuLink({ href, icon: Icon, children }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-elevated">
      <Icon className="h-[18px] w-[18px] text-mute" /> {children}
    </Link>
  );
}

export default function Header() {
  const { user, loading, logout, favoriteIds } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container flex h-[88px] items-center gap-6">
        <Logo />
        <nav className="hidden flex-1 items-center gap-6 xl:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-[14px] font-semibold text-ink transition-colors hover:text-brand-blue">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2.5">
          <Link href="/favoritos" className="hidden h-12 items-center gap-2 rounded-xl px-3 text-[15px] font-bold hover:bg-elevated md:flex">
            <Heart className="h-[18px] w-[18px]" /> Favoritos
            {favoriteIds.size > 0 && <span className="rounded-full bg-brand-blue px-2 text-xs text-white">{favoriteIds.size}</span>}
          </Link>
          {!loading && (user ? <UserMenu user={user} onLogout={logout} /> : <Button href="/entrar" variant="secondary" icon={User} className="hidden md:inline-flex">Entrar</Button>)}
          <Button href="/anunciar" icon={Plus} className="hidden sm:inline-flex">Anunciar imóvel</Button>
          <button className="grid h-12 w-12 place-items-center rounded-xl border border-line xl:hidden" onClick={() => setMobileOpen((o) => !o)} aria-label="Abrir menu" aria-expanded={mobileOpen}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <div className={clsx('border-t border-line bg-white xl:hidden', mobileOpen ? 'block' : 'hidden')}>
        <nav className="container flex flex-col py-3">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-xl px-3 py-3 font-semibold hover:bg-elevated">
              {n.label}
            </Link>
          ))}
          {!user && <Link href="/entrar" className="rounded-xl px-3 py-3 font-semibold text-brand-blue">Entrar ou criar conta</Link>}
        </nav>
      </div>
    </header>
  );
}
