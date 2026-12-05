import clsx from 'clsx';
import { forwardRef } from 'react';

const base =
  'w-full rounded-xl border border-line bg-white text-base text-ink placeholder:text-mute/80 focus:outline-none focus:border-brand-blue focus:ring-4 focus:ring-soft transition';

export function Label({ children, htmlFor, hint }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between text-[13px] font-semibold text-ink">
      {children}
      {hint && <span className="font-medium text-mute">{hint}</span>}
    </label>
  );
}

export function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[13px] font-medium text-danger">{children}</p>;
}

export const Input = forwardRef(function Input({ label, error, hint, icon: Icon, className, id, ...props }, ref) {
  const fid = id || props.name;
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={fid} hint={hint}>
          {label}
        </Label>
      )}
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-mute" aria-hidden />}
        <input ref={ref} id={fid} className={clsx(base, 'h-12', Icon ? 'pl-11 pr-4' : 'px-4', error && 'border-danger')} aria-invalid={!!error} {...props} />
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
});

export function Select({ label, error, options = [], placeholder, className, id, ...props }) {
  const fid = id || props.name;
  return (
    <div className={className}>
      {label && <Label htmlFor={fid}>{label}</Label>}
      <select
        id={fid}
        className={clsx(base, 'h-12 appearance-none bg-[length:18px] bg-[right_14px_center] bg-no-repeat pl-4 pr-10', error && 'border-danger')}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235F6B76' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function Textarea({ label, error, hint, className, id, rows = 5, ...props }) {
  const fid = id || props.name;
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={fid} hint={hint}>
          {label}
        </Label>
      )}
      <textarea id={fid} rows={rows} className={clsx(base, 'px-4 py-3 resize-y', error && 'border-danger')} {...props} />
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function Checkbox({ label, className, ...props }) {
  return (
    <label className={clsx('flex cursor-pointer items-center gap-2.5 text-sm text-ink', className)}>
      <input type="checkbox" className="h-[18px] w-[18px] rounded border-line accent-brand-blue" {...props} />
      {label}
    </label>
  );
}
