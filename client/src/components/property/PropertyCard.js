'use client';

import Link from 'next/link';
import { Bath, BedDouble, Car, MapPin, Maximize, PlayCircle } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import PropertyImage from './PropertyImage';
import FavoriteButton from './FavoriteButton';
import { addressLine, feesLabel, priceLabel } from '@/lib/format';

export default function PropertyCard({ property: p, onHover, highlighted }) {
  const badge = p.isLaunch ? ['Lançamento', 'success'] : p.featured ? ['Destaque', 'blue'] : p.transaction === 'aluguel' ? ['Aluguel', 'dark'] : null;
  return (
    <Link
      href={`/imovel/${p.slug}`}
      onMouseEnter={() => onHover?.(p._id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover ${highlighted ? 'border-brand-blue' : 'border-line'}`}
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-elevated">
        <PropertyImage src={p.images?.[0]?.url} alt={p.title} className="transition duration-500 group-hover:scale-[1.03]" />
        {badge && <Badge tone={badge[1]} className="absolute left-3 top-3">{badge[0]}</Badge>}
        <FavoriteButton id={p._id} className="absolute right-3 top-3" />
        {p.videoUrl && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            <PlayCircle className="h-3.5 w-3.5" /> Vídeo
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="whitespace-nowrap text-[22px] font-bold tracking-tight">{priceLabel(p)}</p>
        <p className="h-[18px] text-xs text-mute">{feesLabel(p)}</p>
        <h3 className="mt-1 truncate font-bold">{p.title}</h3>
        <p className="flex items-center gap-1.5 truncate text-sm text-mute">
          <MapPin className="h-4 w-4 shrink-0" /> {addressLine(p.address)}
        </p>
        <div className="mt-auto flex gap-4 border-t border-line pt-3 text-[13px] font-semibold [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-mute">
          <span className="flex items-center gap-1.5" title="Área útil"><Maximize />{p.area} m²</span>
          {p.bedrooms > 0 && <span className="flex items-center gap-1.5" title="Quartos"><BedDouble />{p.bedrooms}</span>}
          {p.bathrooms > 0 && <span className="flex items-center gap-1.5" title="Banheiros"><Bath />{p.bathrooms}</span>}
          {p.parking > 0 && <span className="flex items-center gap-1.5" title="Vagas"><Car />{p.parking}</span>}
        </div>
      </div>
    </Link>
  );
}
