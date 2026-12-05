'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useRouter } from 'next/navigation';
import { compactPrice } from '@/lib/format';

const pinIcon = (label, active) =>
  L.divIcon({
    className: '',
    html: `<span class="bateu-pin${active ? ' is-active' : ''}">${label}</span>`,
    iconSize: null,
  });

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.setView(points[0], 15);
    else map.fitBounds(points, { padding: [40, 40], maxZoom: 15 });
  }, [map, points]);
  return null;
}

function BoundsWatcher({ onMove }) {
  useMapEvents({
    moveend: (e) => {
      const b = e.target.getBounds();
      onMove?.([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()].map((n) => n.toFixed(5)).join(','));
    },
  });
  return null;
}

/** Search results map with price pins (OpenStreetMap tiles, no API key needed). */
export default function MapView({ items = [], highlightId, onBoundsChange, autoFit = true }) {
  const router = useRouter();
  const points = useMemo(() => items.map((p) => [p.location.coordinates[1], p.location.coordinates[0]]), [items]);
  const center = points[0] || [-23.5505, -46.6333];

  return (
    <MapContainer center={center} zoom={13} scrollWheelZoom className="h-full w-full">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {autoFit && <FitBounds points={points} />}
      <BoundsWatcher onMove={onBoundsChange} />
      {items.map((p, i) => (
        <Marker
          key={p._id}
          position={points[i]}
          icon={pinIcon(compactPrice(p), highlightId === p._id)}
          zIndexOffset={highlightId === p._id ? 1000 : 0}
          eventHandlers={{ click: () => router.push(`/imovel/${p.slug}`) }}
        />
      ))}
    </MapContainer>
  );
}
