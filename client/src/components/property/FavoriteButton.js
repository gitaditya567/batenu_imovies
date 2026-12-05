'use client';

import clsx from 'clsx';
import { Heart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function FavoriteButton({ id, className, variant = 'overlay' }) {
  const { favoriteIds, toggleFavorite } = useAuth();
  const on = favoriteIds.has(String(id));
  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(id);
  };
  if (variant === 'button') {
    return (
      <button onClick={onClick} className={clsx('inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-bold', className)} aria-pressed={on}>
        <Heart className={clsx('h-[18px] w-[18px]', on && 'fill-[#E5364B] text-[#E5364B]')} /> {on ? 'Salvo' : 'Salvar'}
      </button>
    );
  }
  return (
    <button
      onClick={onClick}
      aria-label={on ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
      aria-pressed={on}
      className={clsx('grid h-9 w-9 place-items-center rounded-full transition', on ? 'bg-white text-[#E5364B]' : 'bg-black/55 text-white hover:bg-black/70', className)}
    >
      <Heart className={clsx('h-5 w-5', on && 'fill-current')} />
    </button>
  );
}
