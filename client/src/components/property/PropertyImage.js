'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';

/** next/image with a graceful fallback when a listing photo is missing or fails to load. */
export default function PropertyImage({ src, alt, className = '', sizes = '(max-width:768px) 100vw, 33vw', priority }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-elevated text-mute ${className}`}>
        <ImageOff className="h-7 w-7" />
        <span className="text-xs font-medium">Sem foto</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} onError={() => setFailed(true)} />;
}
