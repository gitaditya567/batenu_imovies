'use client';

import dynamic from 'next/dynamic';
import { Spinner } from '@/components/ui/misc';

const Loading = () => (
  <div className="grid h-full w-full place-items-center bg-elevated">
    <Spinner />
  </div>
);

// Leaflet touches `window`, so maps only render in the browser.
export const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: Loading });
export const LocationMap = dynamic(() => import('./LocationMap'), { ssr: false, loading: Loading });
