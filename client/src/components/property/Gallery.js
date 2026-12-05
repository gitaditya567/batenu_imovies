'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, PlayCircle, X } from 'lucide-react';
import PropertyImage from './PropertyImage';

export default function Gallery({ images = [], title, hasVideo = false }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const go = useCallback((d) => setIndex((i) => (i + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, go]);

  const show = (i) => {
    setIndex(i);
    setOpen(true);
  };

  return (
    <>
      <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
        <div className="relative">
          <button className="relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-elevated" onClick={() => show(0)} aria-label="Abrir galeria">
            <PropertyImage src={images[0]?.url} alt={title} priority sizes="(max-width:768px) 100vw, 66vw" />
          </button>
          <div className="pointer-events-none absolute bottom-4 right-4 flex gap-2">
            {hasVideo && (
              <a href="#video" className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-xl bg-brand-blue px-4 text-sm font-bold text-white shadow-card transition hover:bg-brand-blue-dark">
                <PlayCircle className="h-4 w-4" /> Ver vídeo
              </a>
            )}
            <button onClick={() => show(0)} className="pointer-events-auto inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold shadow-card">
              <Images className="h-4 w-4" /> Ver {images.length} {images.length === 1 ? 'foto' : 'fotos'}
            </button>
          </div>
        </div>
        <div className="hidden grid-cols-2 gap-3 md:grid">
          {images.slice(1, 5).map((img, i) => (
            <button key={img.url} className="relative overflow-hidden rounded-2xl bg-elevated" onClick={() => show(i + 1)} aria-label={`Foto ${i + 2}`}>
              <PropertyImage src={img.url} alt={`${title} — foto ${i + 2}`} sizes="17vw" />
            </button>
          ))}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white" role="dialog" aria-modal="true" aria-label="Galeria de fotos">
          <div className="flex items-center justify-between p-4">
            <span className="text-sm font-semibold">
              {index + 1} / {images.length}
            </span>
            <button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-white/10" aria-label="Fechar">
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="relative flex-1">
            <PropertyImage src={images[index]?.url} alt={`${title} — foto ${index + 1}`} sizes="100vw" className="!object-contain" />
            {images.length > 1 && (
              <>
                <button onClick={() => go(-1)} className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Anterior">
                  <ChevronLeft />
                </button>
                <button onClick={() => go(1)} className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Próxima">
                  <ChevronRight />
                </button>
              </>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto p-4">
            {images.map((img, i) => (
              <button key={img.url} onClick={() => setIndex(i)} className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg ${i === index ? 'ring-2 ring-brand-sky' : 'opacity-60'}`}>
                <PropertyImage src={img.url} alt="" sizes="96px" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
