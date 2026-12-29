import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function Textarea({ label, error, id, ...props }: TextareaProps) {
  const inputId = id ?? props.name;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-ink/80 font-body">
        {label}
      </label>
      <textarea
        id={inputId}
        rows={3}
        className={`w-full rounded-lg border bg-white px-3 py-2.5 font-body text-sm text-ink placeholder:text-ink/30 transition focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass resize-none ${error ? 'border-red-400' : 'border-ink/15'}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500 font-body">{error}</p>}
    </div>
  );
}