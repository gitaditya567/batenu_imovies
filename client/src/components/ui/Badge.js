import clsx from 'clsx';

const tones = {
  blue: 'bg-brand-blue text-white',
  success: 'bg-success text-white',
  dark: 'bg-black/70 text-white',
  soft: 'bg-soft text-brand-blue',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  neutral: 'bg-elevated text-mute',
  'success-soft': 'bg-success/10 text-success',
};

export default function Badge({ tone = 'blue', className, children }) {
  return <span className={clsx('inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold', tones[tone], className)}>{children}</span>;
}
