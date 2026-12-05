'use client';

import { useState } from 'react';
import Chip from '@/components/ui/Chip';
import PropertyImage from './PropertyImage';

/** Turns a YouTube/Vimeo share link into an embeddable URL. */
function toEmbed(url) {
  if (!url) return null;
  const yt = url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return url;
}

export default function MediaTabs({ property }) {
  const tabs = [
    property.videoUrl && { key: 'video', label: 'Vídeo' },
    property.floorPlanUrl && { key: 'planta', label: 'Planta' },
    property.tourUrl && { key: 'tour', label: 'Tour 360°' },
  ].filter(Boolean);
  const [tab, setTab] = useState(tabs[0]?.key);
  if (!tabs.length) return null;

  return (
    <section id="video" className="mt-10 scroll-mt-24">
      <h2 className="mb-3 text-xl font-bold">Mais sobre o imóvel</h2>
      <div className="mb-4 flex gap-2">
        {tabs.map((t) => (
          <Chip key={t.key} active={tab === t.key} onClick={() => setTab(t.key)}>
            {t.label}
          </Chip>
        ))}
      </div>
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-elevated">
        {tab === 'video' && <iframe src={toEmbed(property.videoUrl)} title="Vídeo do imóvel" className="h-full w-full" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
        {tab === 'tour' && <iframe src={property.tourUrl} title="Tour virtual 360°" className="h-full w-full" allowFullScreen />}
        {tab === 'planta' && <PropertyImage src={property.floorPlanUrl} alt="Planta do imóvel" className="!object-contain bg-white" />}
      </div>
    </section>
  );
}
