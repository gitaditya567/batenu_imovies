'use client';

import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const list = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) list.push(i);
    else if (list[list.length - 1] !== '…') list.push('…');
  }
  const btn = 'grid h-10 min-w-10 place-items-center rounded-xl border px-3 text-sm font-semibold';
  return (
    <nav className="flex items-center gap-2" aria-label="Paginação">
      <button className={clsx(btn, 'border-line bg-white disabled:opacity-40')} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Página anterior">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {list.map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className="px-1 text-mute">
            …
          </span>
        ) : (
          <button key={p} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined} className={clsx(btn, p === page ? 'border-brand-blue bg-brand-blue text-white' : 'border-line bg-white')}>
            {p}
          </button>
        ),
      )}
      <button className={clsx(btn, 'border-line bg-white disabled:opacity-40')} disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Próxima página">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
