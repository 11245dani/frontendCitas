import type { ReactNode } from 'react';

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'danger' | 'warning' }) {
  const tones = {
    neutral: 'bg-ink/8 text-ink/60',
    success: 'bg-teal/10 text-teal',
    danger: 'bg-red-50 text-red-500',
    warning: 'bg-brass/15 text-brass',
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium font-body ${tones[tone]}`}>
      {children}
    </span>
  );
}