import type { SelectHTMLAttributes, ReactNode } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  children: ReactNode;
}

export function Select({ label, error, id, children, ...props }: SelectProps) {
  const inputId = id ?? props.name;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-ink/80 font-body">
        {label}
      </label>
      <select
        id={inputId}
        className={`w-full rounded-lg border bg-white px-3 py-2.5 font-body text-sm text-ink transition focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass ${error ? 'border-red-400' : 'border-ink/15'}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-500 font-body">{error}</p>}
    </div>
  );
}