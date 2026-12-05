import clsx from 'clsx';

export default function Chip({ active, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={!!active}
      className={clsx(
        'inline-flex h-[38px] items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition-colors',
        active ? 'border-brand-blue bg-brand-blue text-white' : 'border-line bg-white text-ink hover:border-[#c8cfd7]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
