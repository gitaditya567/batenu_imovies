'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

export default function ShareButton({ title }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled, fall back to copying */
      }
    }
    await navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button onClick={share} className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-bold">
      {copied ? <Check className="h-[18px] w-[18px] text-success" /> : <Share2 className="h-[18px] w-[18px]" />}
      {copied ? 'Link copiado' : 'Compartilhar'}
    </button>
  );
}
