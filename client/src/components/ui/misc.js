import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

export function Spinner({ className }) {
  return <Loader2 className={clsx('h-6 w-6 animate-spin text-brand-blue', className)} aria-label="Carregando" />;
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-soft text-brand-blue">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="mt-1.5 max-w-md text-sm text-mute">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Card({ className, children, ...props }) {
  return (
    <div className={clsx('rounded-2xl border border-line bg-white', className)} {...props}>
      {children}
    </div>
  );
}

export function IconBox({ icon: Icon, className }) {
  return (
    <span className={clsx('grid h-11 w-11 place-items-center rounded-xl bg-soft text-brand-blue', className)}>
      <Icon className="h-[22px] w-[22px]" aria-hidden />
    </span>
  );
}

export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight md:text-[28px]">{title}</h2>
        {subtitle && <p className="mt-1 text-mute">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Alert({ tone = 'danger', children }) {
  const tones = { danger: 'bg-danger/10 text-danger', success: 'bg-success/10 text-success', info: 'bg-soft text-ink' };
  return <div className={clsx('rounded-xl px-4 py-3 text-sm font-medium', tones[tone])}>{children}</div>;
}
