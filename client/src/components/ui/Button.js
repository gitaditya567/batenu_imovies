import Link from 'next/link';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-brand-blue text-white hover:bg-brand-blue-dark',
  secondary: 'bg-white text-ink border border-line hover:border-[#c8cfd7]',
  outline: 'border-[1.5px] border-brand-blue text-brand-blue hover:bg-soft',
  ghost: 'text-ink hover:bg-elevated',
  danger: 'bg-white text-danger border border-line hover:border-danger',
};
const sizes = { sm: 'h-9 px-3 text-sm gap-1.5', md: 'h-12 px-5 text-[15px] gap-2', lg: 'h-14 px-6 text-base gap-2' };

export default function Button({ href, variant = 'primary', size = 'md', icon: Icon, loading, full, className, children, ...props }) {
  const cls = clsx(
    'inline-flex items-center justify-center rounded-xl font-bold whitespace-nowrap transition-colors focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-sky disabled:opacity-50 disabled:pointer-events-none',
    variants[variant],
    sizes[size],
    full && 'w-full',
    className,
  );
  const content = (
    <>
      {loading ? <Loader2 className="h-[18px] w-[18px] animate-spin" /> : Icon && <Icon className="h-[18px] w-[18px]" aria-hidden />}
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <button className={cls} disabled={loading || props.disabled} {...props}>
      {content}
    </button>
  );
}
