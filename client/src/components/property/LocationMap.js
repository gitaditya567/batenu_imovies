'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Circle, MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';

const homeIcon = L.divIcon({ className: '', html: '<span class="bateu-home-pin"></span>', iconSize: [36, 36], iconAnchor: [18, 18] });

function ClickToPick({ onPick }) {
  useMapEvents({ click: (e) => onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

/** Single-location map. With onPick it becomes a pin picker (used when posting a listing). */
export default function LocationMap({ lat, lng, approximate = false, onPick, zoom = 15 }) {
  const pos = [lat, lng];
  return (
    <MapContainer key={`${lat.toFixed(3)},${lng.toFixed(3)}`} center={pos} zoom={zoom} scrollWheelZoom={!!onPick} className="h-full w-full">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {approximate ? <Circle center={pos} radius={300} pathOptions={{ color: '#0F7FFF', fillOpacity: 0.12 }} /> : <Marker position={pos} icon={homeIcon} />}
      {onPick && <ClickToPick onPick={onPick} />}
    </MapContainer>
  );
}
