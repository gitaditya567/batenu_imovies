import Link from 'next/link';
import Image from 'next/image';
import { asset } from '@/lib/constants';

/** Brand manual: colored logo only on black; mono graphite logo on light backgrounds. */
export default function Logo({ variant = 'mono', full = false, height, className = '' }) {
  const src = full
    ? variant === 'color'
      ? '/brand/bateu-logo-full.jpg'
      : '/brand/bateu-logo-full-mono.png'
    : variant === 'color'
      ? '/brand/bateu-symbol.jpg'
      : '/brand/bateu-symbol-mono.png';
  const size = full ? { width: 176, height: 150 } : { width: 54, height: 56 };
  return (
    <Link href="/" aria-label="Bateu Imóveis — página inicial" className={`inline-flex shrink-0 ${className}`}>
      <Image src={asset(src)} alt="Bateu Imóveis" {...size} priority className="h-auto w-auto" style={{ height: height ?? (full ? 150 : 56), width: 'auto' }} />
    </Link>
  );
}
